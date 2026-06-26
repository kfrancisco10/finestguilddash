import { NextResponse } from 'next/server'
import { generateText } from 'ai'
import { gateway } from '@ai-sdk/gateway'
import { createClient } from '@/lib/supabase/server'

// Calculate Levenshtein distance for fuzzy matching
function levenshteinDistance(a: string, b: string): number {
  const matrix: number[][] = []
  
  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i]
  }
  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j
  }
  
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1]
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        )
      }
    }
  }
  
  return matrix[b.length][a.length]
}

// Find best matching member IGN
function findBestMatch(parsedName: string, memberIgns: string[]): { ign: string; confidence: number } | null {
  const normalizedParsed = parsedName.toLowerCase().trim()
  
  // Exact match first
  for (const ign of memberIgns) {
    if (ign.toLowerCase() === normalizedParsed) {
      return { ign, confidence: 1.0 }
    }
  }
  
  // Fuzzy match
  let bestMatch: { ign: string; distance: number } | null = null
  
  for (const ign of memberIgns) {
    const distance = levenshteinDistance(normalizedParsed, ign.toLowerCase())
    const maxLen = Math.max(normalizedParsed.length, ign.length)
    
    // Only consider if similarity is above threshold (70%)
    const similarity = 1 - (distance / maxLen)
    if (similarity >= 0.7) {
      if (!bestMatch || distance < bestMatch.distance) {
        bestMatch = { ign, distance }
      }
    }
  }
  
  if (bestMatch) {
    const maxLen = Math.max(normalizedParsed.length, bestMatch.ign.length)
    const confidence = 1 - (bestMatch.distance / maxLen)
    return { ign: bestMatch.ign, confidence }
  }
  
  return null
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const file = formData.get('image') as File
    
    if (!file) {
      return NextResponse.json({ error: 'No image provided' }, { status: 400 })
    }

    // Fetch existing members from database for validation
    const supabase = await createClient()
    const { data: membersData } = await supabase
      .from('members')
      .select('ign')
    
    const knownIgns = membersData?.map(m => m.ign) || []

    // Convert file to base64
    const bytes = await file.arrayBuffer()
    const base64 = Buffer.from(bytes).toString('base64')
    const mimeType = file.type || 'image/png'

    // Use AI to parse the party spreadsheet
    const knownIgnsList = knownIgns.length > 0 
      ? `\n\nKNOWN GUILD MEMBERS (use these exact spellings when matching):\n${knownIgns.join(', ')}`
      : ''
    
    const { text } = await generateText({
      model: gateway('openai/gpt-4o'),
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              image: `data:${mimeType};base64,${base64}`
            },
            {
              type: 'text',
              text: `Analyze this spreadsheet image showing party assignments for a game guild. 
              
The spreadsheet has:
- Row headers showing "Parties" with numbered columns (1, 2, 3, etc. up to 16 or more)
- Under each party number column, there are player IGN names (in-game names) - usually 5 slots but some may be EMPTY/BLANK
- Below that is a "PAGES" section showing page number assignments
- There may also be "GUILD MASTER PAGES" section

Extract the party data in this exact JSON format:
{
  "parties": [
    {
      "partyNumber": 1,
      "members": ["IGN1", "IGN2", "IGN3", "IGN4", "IGN5"],
      "pages": [4, 29, 45]
    },
    ...
  ]
}

IMPORTANT RULES:
- DO NOT fill empty slots with other IGNs - if a party has only 3 or 4 members, return only those members
- If a cell is blank/empty, do NOT include it - only include actual IGN names that are visible
- Match IGN spellings to the known guild members list below when possible
- If an IGN closely matches a known member, use the known member's exact spelling
- Extract page numbers assigned to each party column
- Party numbers are sequential starting from 1
- Return ONLY valid JSON, no other text${knownIgnsList}`
            }
          ]
        }
      ]
    })

    // Parse the response
    let parsedData
    try {
      // Clean the response - remove markdown code blocks if present
      let cleanedText = text.trim()
      if (cleanedText.startsWith('```json')) {
        cleanedText = cleanedText.slice(7)
      }
      if (cleanedText.startsWith('```')) {
        cleanedText = cleanedText.slice(3)
      }
      if (cleanedText.endsWith('```')) {
        cleanedText = cleanedText.slice(0, -3)
      }
      parsedData = JSON.parse(cleanedText.trim())
    } catch (parseError) {
      console.error('Failed to parse AI response:', text)
      return NextResponse.json({ 
        error: 'Failed to parse party data from image',
        rawResponse: text 
      }, { status: 422 })
    }

    // Validate and clean parsed data
    if (!parsedData.parties || !Array.isArray(parsedData.parties)) {
      return NextResponse.json({ 
        error: 'Invalid party data format',
        parties: [] 
      }, { status: 422 })
    }

    // Remove duplicates and clean data, matching to known members
    const seenMembers = new Set<string>()
    const seenPartyNumbers = new Set<number>()
    const unmatchedMembers: string[] = []
    
    const cleanedParties = parsedData.parties
      .filter((party: { partyNumber: number; members: string[] }) => {
        // Skip if party number is invalid or duplicate
        if (!party.partyNumber || typeof party.partyNumber !== 'number') return false
        if (seenPartyNumbers.has(party.partyNumber)) return false
        seenPartyNumbers.add(party.partyNumber)
        return true
      })
      .map((party: { partyNumber: number; members: string[]; pages?: number[] }) => {
        // Clean, dedupe, and match members to known IGNs
        const cleanedMembers = (party.members || [])
          .filter((m: string) => m && typeof m === 'string' && m.trim().length > 0)
          .map((m: string) => {
            const trimmed = m.trim()
            
            // Try to match to known member
            if (knownIgns.length > 0) {
              const match = findBestMatch(trimmed, knownIgns)
              if (match) {
                return match.ign // Use the correct IGN from database
              } else {
                unmatchedMembers.push(trimmed)
              }
            }
            
            return trimmed
          })
          .filter((m: string) => {
            // Skip if member already seen in another party
            const normalizedName = m.toLowerCase()
            if (seenMembers.has(normalizedName)) return false
            seenMembers.add(normalizedName)
            return true
          })

        // Clean and dedupe pages
        const cleanedPages = [...new Set(
          (party.pages || [])
            .filter((p: number) => typeof p === 'number' && !isNaN(p) && p > 0)
        )].sort((a, b) => a - b)

        return {
          partyNumber: party.partyNumber,
          members: cleanedMembers,
          pages: cleanedPages
        }
      })
      .filter((party: { members: string[] }) => party.members.length > 0) // Remove empty parties

    return NextResponse.json({ 
      parties: cleanedParties,
      unmatchedMembers: unmatchedMembers.length > 0 ? unmatchedMembers : undefined
    })
  } catch (error) {
    console.error('OCR Error:', error)
    return NextResponse.json({ 
      error: 'Failed to process image',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
