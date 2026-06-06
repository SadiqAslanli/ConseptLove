// This is a local database utility that uses localStorage.
// You can easily swap this with Supabase by replacing the functions below.
// Instructions on how to connect Supabase are provided at the bottom of this file.

export interface Invitation {
  id: string;
  title: string;
  message: string;
  question: string;
  senderName?: string;
  theme: 'pink' | 'red' | 'starry' | 'sunset';
  musicUrl?: string;
  meetingActivity?: string;
  meetingDate?: string;
  meetingTime?: string;
  status: 'pending' | 'accepted';
  acceptedAt?: string | null;
  createdAt: string;
}

const STORAGE_KEY = 'romantic_invitations';

// Helper to get all invitations
export function getInvitations(): Invitation[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

// Helper to save all invitations
export function saveInvitations(invitations: Invitation[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(invitations));
}

// Get single invitation by ID
export function getInvitationById(id: string): Invitation | null {
  const invites = getInvitations();
  return invites.find(inv => inv.id === id) || null;
}

// Create new invitation
export function createInvitation(invitation: Omit<Invitation, 'id' | 'status' | 'createdAt' | 'acceptedAt'>): Invitation {
  const newInvite: Invitation = {
    ...invitation,
    senderName: invitation.senderName?.trim() || undefined,
    id: Math.random().toString(36).substring(2, 9),
    status: 'pending',
    createdAt: new Date().toISOString(),
    acceptedAt: null
  };
  const invites = getInvitations();
  invites.push(newInvite);
  saveInvitations(invites);
  return newInvite;
}

// Accept invitation
export function acceptInvitation(id: string, meetingDate?: string, meetingTime?: string, meetingActivity?: string): Invitation | null {
  const invites = getInvitations();
  const index = invites.findIndex(inv => inv.id === id);
  if (index === -1) return null;
  
  invites[index].status = 'accepted';
  invites[index].acceptedAt = new Date().toISOString();
  if (meetingDate !== undefined) {
    invites[index].meetingDate = meetingDate || undefined;
  }
  if (meetingTime !== undefined) {
    invites[index].meetingTime = meetingTime || undefined;
  }
  if (meetingActivity !== undefined) {
    invites[index].meetingActivity = meetingActivity || undefined;
  }
  saveInvitations(invites);
  return invites[index];
}

// Delete invitation
export function deleteInvitation(id: string): boolean {
  const invites = getInvitations();
  const filtered = invites.filter(inv => inv.id !== id);
  if (filtered.length === invites.length) return false;
  saveInvitations(filtered);
  return true;
}

/*
========================================================================
HOW TO CONNECT SUPABASE:
========================================================================

1. Install Supabase client:
   npm install @supabase/supabase-js

2. Create a Supabase client file (e.g., src/app/utils/supabaseClient.ts):
   import { createClient } from '@supabase/supabase-js';
   const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
   const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
   export const supabase = createClient(supabaseUrl, supabaseAnonKey);

3. Re-implement the DB functions using Supabase:

   export async function getInvitations() {
     const { data, error } = await supabase.from('invitations').select('*').order('created_at', { ascending: false });
     if (error) throw error;
     return data;
   }

   export async function getInvitationById(id: string) {
     const { data, error } = await supabase.from('invitations').select('*').eq('id', id).single();
     if (error) return null;
     return data;
   }

   export async function createInvitation(invitation) {
     const { data, error } = await supabase.from('invitations').insert([{ ...invitation, status: 'pending' }]).select().single();
     if (error) throw error;
     return data;
   }

   export async function acceptInvitation(id: string) {
     const { data, error } = await supabase.from('invitations').update({ status: 'accepted', accepted_at: new Date().toISOString() }).eq('id', id).select().single();
     if (error) throw error;
     return data;
   }
========================================================================
*/
