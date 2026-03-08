
export enum UserRole {
  USER = 'user',
  ADMIN = 'admin'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  status: 'online' | 'offline' | 'away';
  lastSeen?: string;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string; // Could be a User ID or Group ID
  content: string;
  timestamp: string;
  status: 'sent' | 'delivered' | 'read';
  type: 'text' | 'image' | 'file' | 'system';
  isFlagged?: boolean;
  fileName?: string;
}

export interface Group {
  id: string;
  name: string;
  description: string;
  members: string[]; // User IDs
  adminId: string;
  avatar: string;
  lastMessage?: string;
}

export interface ChatState {
  currentUser: User | null;
  activeChat: string | null; // ID of user or group
  messages: Message[];
  users: User[];
  groups: Group[];
}
