'use client'

import useSWR from 'swr'
import type { GuildMember, GuildEvent, Announcement, AuctionItem, AuctionAssignment } from './types'

const fetcher = (url: string) => fetch(url).then(res => res.json())

export function useMembers() {
  const { data, error, isLoading, mutate } = useSWR<GuildMember[]>('/api/members', fetcher)
  
  const addMember = async (member: Omit<GuildMember, 'id' | 'joinedAt'>) => {
    const res = await fetch('/api/members', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(member)
    })
    if (res.ok) {
      const newMember = await res.json()
      mutate([newMember, ...(data || [])])
      return newMember
    }
    throw new Error('Failed to add member')
  }
  
  const updateMember = async (id: string, updates: Partial<GuildMember>) => {
    const res = await fetch('/api/members', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...updates })
    })
    if (res.ok) {
      mutate(data?.map(m => m.id === id ? { ...m, ...updates } : m))
    }
  }
  
  const deleteMember = async (id: string) => {
    const res = await fetch(`/api/members?id=${id}`, { method: 'DELETE' })
    if (res.ok) {
      mutate(data?.filter(m => m.id !== id))
    }
  }
  
  return { members: data || [], isLoading, error, addMember, updateMember, deleteMember, mutate }
}

export function useEvents() {
  const { data, error, isLoading, mutate } = useSWR<GuildEvent[]>('/api/events', fetcher)
  
  const addEvent = async (event: Omit<GuildEvent, 'id'>) => {
    const res = await fetch('/api/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(event)
    })
    if (res.ok) {
      const newEvent = await res.json()
      mutate([newEvent, ...(data || [])])
      return newEvent
    }
    throw new Error('Failed to add event')
  }
  
  const deleteEvent = async (id: string) => {
    const res = await fetch(`/api/events?id=${id}`, { method: 'DELETE' })
    if (res.ok) {
      mutate(data?.filter(e => e.id !== id))
    }
  }
  
  return { events: data || [], isLoading, error, addEvent, deleteEvent, mutate }
}

export function useAnnouncements() {
  const { data, error, isLoading, mutate } = useSWR<Announcement[]>('/api/announcements', fetcher)
  
  const addAnnouncement = async (announcement: Omit<Announcement, 'id' | 'createdAt' | 'author'>) => {
    const res = await fetch('/api/announcements', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(announcement)
    })
    if (res.ok) {
      const newAnnouncement = await res.json()
      mutate([newAnnouncement, ...(data || [])])
      return newAnnouncement
    }
    throw new Error('Failed to add announcement')
  }
  
  const deleteAnnouncement = async (id: string) => {
    const res = await fetch(`/api/announcements?id=${id}`, { method: 'DELETE' })
    if (res.ok) {
      mutate(data?.filter(a => a.id !== id))
    }
  }
  
  return { announcements: data || [], isLoading, error, addAnnouncement, deleteAnnouncement, mutate }
}

export function useAuction() {
  const { data, error, isLoading, mutate } = useSWR<{ items: AuctionItem[], assignments: AuctionAssignment[] }>('/api/auction', fetcher)
  
  const addAssignment = async (assignment: Omit<AuctionAssignment, 'id' | 'assignedAt'>) => {
    const res = await fetch('/api/auction', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(assignment)
    })
    if (res.ok) {
      const newAssignment = await res.json()
      mutate({
        items: data?.items || [],
        assignments: [newAssignment, ...(data?.assignments || [])]
      })
      return newAssignment
    }
    const errorData = await res.json().catch(() => ({}))
    throw new Error(errorData.error || 'Failed to add assignment')
  }
  
  const deleteAssignment = async (id: string) => {
    const res = await fetch(`/api/auction?id=${id}`, { method: 'DELETE' })
    if (res.ok) {
      mutate({
        items: data?.items || [],
        assignments: data?.assignments?.filter(a => a.id !== id) || []
      })
    }
  }
  
  return { 
    items: data?.items || [], 
    assignments: data?.assignments || [], 
    isLoading, 
    error, 
    addAssignment, 
    deleteAssignment, 
    mutate 
  }
}
