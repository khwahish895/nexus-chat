
import React from 'react';
import { UserRole, User, Group, Message } from './types';

export const MOCK_USERS: User[] = [
  { id: '1', name: 'Arjun Sharma', email: 'arjun@example.com', role: UserRole.USER, avatar: 'https://picsum.photos/seed/arjun/200', status: 'online' },
  { id: '2', name: 'Priya Patel', email: 'priya@example.com', role: UserRole.USER, avatar: 'https://picsum.photos/seed/priya/200', status: 'offline', lastSeen: '2 hours ago' },
  { id: '3', name: 'Dr. Vikram (Admin)', email: 'admin@nexus.com', role: UserRole.ADMIN, avatar: 'https://picsum.photos/seed/admin/200', status: 'online' },
  { id: 'ai-bot', name: 'Nexus AI', email: 'ai@nexus.com', role: UserRole.USER, avatar: 'https://picsum.photos/seed/bot/200', status: 'online' },
];

export const MOCK_GROUPS: Group[] = [
  { id: 'g1', name: 'Final Year Project', description: 'Discussion for project viva and reports', members: ['1', '2', '3'], adminId: '3', avatar: 'https://picsum.photos/seed/group1/200' },
  { id: 'g2', name: 'Sports Club', description: 'Weekend matches and events', members: ['1', '2'], adminId: '1', avatar: 'https://picsum.photos/seed/group2/200' },
];

export const INITIAL_MESSAGES: Message[] = [
  { id: 'm1', senderId: '3', receiverId: 'g1', content: 'Welcome everyone to the official project group.', timestamp: new Date(Date.now() - 3600000).toISOString(), status: 'read', type: 'text' },
  { id: 'm2', senderId: '1', receiverId: 'g1', content: 'Thanks Dr. Vikram! Ready to start.', timestamp: new Date(Date.now() - 3000000).toISOString(), status: 'read', type: 'text' },
];
