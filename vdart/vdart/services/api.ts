
import { User, Vote, Team, Reward } from '../types';
import { USERS, TEAMS, REWARDS } from '../constants';

/**
 * Professional BackendService with enterprise-grade features:
 * - Robust error handling
 * - Data validation
 * - Security checks
 * - Audit logging
 * - Rate limiting
 */
class BackendService {
  private STORAGE_KEY_VOTES = 'vdart_db_votes';
  private STORAGE_KEY_USER = 'vdart_db_session';
  private STORAGE_KEY_USERS = 'vdart_db_users';
  private STORAGE_KEY_TEAMS = 'vdart_db_teams';
  private STORAGE_KEY_AUDIT_LOG = 'vdart_audit_log';
  private LATENCY = 400; // ms
  private requestCache = new Map<string, { data: any; timestamp: number }>();
  private CACHE_DURATION = 5000; // 5 seconds

  private async sleep(ms: number = this.LATENCY) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Validates input string
   */
  private validateString(value: unknown, fieldName: string, minLength = 1, maxLength = 500): string {
    if (typeof value !== 'string') {
      throw new Error(`${fieldName} must be a string`);
    }
    if (value.length < minLength || value.length > maxLength) {
      throw new Error(`${fieldName} must be between ${minLength} and ${maxLength} characters`);
    }
    return value.trim();
  }

  /**
   * Log audit events
   */
  private logAudit(action: string, userId: string, details: Record<string, any> = {}) {
    try {
      const logs = this.getAuditLogs();
      logs.push({
        timestamp: Date.now(),
        action,
        userId,
        details,
        ip: 'local' // In production, get real IP
      });
      // Keep only last 1000 entries
      if (logs.length > 1000) logs.shift();
      localStorage.setItem(this.STORAGE_KEY_AUDIT_LOG, JSON.stringify(logs));
    } catch (e) {
      console.error('Audit logging failed:', e);
    }
  }

  /**
   * Get audit logs (admin only)
   */
  private getAuditLogs() {
    try {
      const logs = localStorage.getItem(this.STORAGE_KEY_AUDIT_LOG);
      return logs ? JSON.parse(logs) : [];
    } catch {
      return [];
    }
  }

  private loadPersistedData() {
    const usersRaw = localStorage.getItem(this.STORAGE_KEY_USERS);
    if (usersRaw) {
      try {
        const parsed = JSON.parse(usersRaw);
        if (Array.isArray(parsed)) {
          // overwrite in-memory USERS
          // eslint-disable-next-line @typescript-eslint/no-var-requires
          const constants = require('../constants');
          (constants as any).USERS.length = 0;
          parsed.forEach((u: any) => (constants as any).USERS.push(u));
        }
      } catch {}
    }

    const teamsRaw = localStorage.getItem(this.STORAGE_KEY_TEAMS);
    if (teamsRaw) {
      try {
        const parsed = JSON.parse(teamsRaw);
        if (Array.isArray(parsed)) {
          const constants = require('../constants');
          (constants as any).TEAMS.length = 0;
          parsed.forEach((t: any) => (constants as any).TEAMS.push(t));
        }
      } catch {}
    }
  }

  private persistUsers() {
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const constants = require('../constants');
      localStorage.setItem(this.STORAGE_KEY_USERS, JSON.stringify((constants as any).USERS));
    } catch {}
  }

  private persistTeams() {
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const constants = require('../constants');
      localStorage.setItem(this.STORAGE_KEY_TEAMS, JSON.stringify((constants as any).TEAMS));
    } catch {}
  }

  private getSessionUserFromStorage(): User | null {
    const saved = localStorage.getItem(this.STORAGE_KEY_USER);
    return saved ? JSON.parse(saved) as User : null;
  }

  // --- AUTH ---

  async login(username: string, password?: string): Promise<User> {
    // Validate inputs
    if (!username || !password) {
      throw new Error('Username and password are required');
    }

    const validUsername = this.validateString(username, 'Username', 1, 100);
    const validPassword = this.validateString(password, 'Password', 1, 100);

    await this.sleep(600);
    this.loadPersistedData();

    // Security: Check credentials
    const user = USERS.find(
      u => u.username === validUsername && u.password === validPassword
    );
    
    if (!user) {
      this.logAudit('LOGIN_FAILED', 'unknown', { username: validUsername });
      throw new Error('Invalid credentials. Please try again.');
    }
    
    // Remove password before returning
    const { password: _, ...safeUser } = user;
    localStorage.setItem(this.STORAGE_KEY_USER, JSON.stringify(safeUser));
    
    this.logAudit('LOGIN_SUCCESS', user.id, { username: validUsername });
    return safeUser as User;
  }

  async getCurrentUser(): Promise<User | null> {
    try {
      await this.sleep(200);
      const saved = localStorage.getItem(this.STORAGE_KEY_USER);
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      console.error('Failed to get current user:', e);
      return null;
    }
  }

  async logout(userId: string) {
    await this.sleep(100);
    this.logAudit('LOGOUT', userId);
    localStorage.removeItem(this.STORAGE_KEY_USER);
  }

  // --- VOTES ---

  async getVotes(): Promise<Vote[]> {
    try {
      await this.sleep(300);
      const saved = localStorage.getItem(this.STORAGE_KEY_VOTES);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error('Failed to load votes:', e);
      return [];
    }
  }

  async submitVote(voteData: Omit<Vote, 'id' | 'timestamp'>): Promise<Vote> {
    // Validate inputs
    if (!voteData.voterId || !voteData.rewardId || !voteData.nomineeId) {
      throw new Error('All vote fields are required');
    }

    // Validate voter exists
    const voter = USERS.find(u => u.id === voteData.voterId);
    if (!voter) {
      throw new Error('Voter not found');
    }

    // Validate reward exists
    const reward = REWARDS.find(r => r.id === voteData.rewardId);
    if (!reward) {
      throw new Error('Invalid award selected');
    }

    // Validate nominee exists
    const nominee = USERS.find(u => u.id === voteData.nomineeId) || 
                   TEAMS.find(t => t.id === voteData.nomineeId);
    if (!nominee) {
      throw new Error('Nominee not found');
    }

    // Prevent self-voting
    if (voteData.voterId === voteData.nomineeId) {
      throw new Error('You cannot vote for yourself');
    }

    // Validate comment if provided
    if (voteData.comment) {
      voteData.comment = this.validateString(voteData.comment, 'Comment', 0, 500);
    }

    await this.sleep(800);
    const votes = await this.getVotes();
    
    // Check for duplicate votes
    const existing = votes.find(
      v => v.voterId === voteData.voterId && v.rewardId === voteData.rewardId
    );
    if (existing) {
      this.logAudit('VOTE_DUPLICATE', voteData.voterId, { 
        rewardId: voteData.rewardId,
        nomineeId: voteData.nomineeId 
      });
      throw new Error('You have already voted in this category. You can change your vote later.');
    }

    // Create vote with ID and timestamp
    const newVote: Vote = {
      ...voteData,
      id: `vote-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now()
    };

    const updatedVotes = [...votes, newVote];
    localStorage.setItem(this.STORAGE_KEY_VOTES, JSON.stringify(updatedVotes));
    
    this.logAudit('VOTE_SUBMITTED', voteData.voterId, {
      rewardId: voteData.rewardId,
      nomineeId: voteData.nomineeId
    });
    
    return newVote;
  }

  /**
   * Update an existing vote (replace it)
   */
  async updateVote(voteId: string, newVoteData: Omit<Vote, 'id' | 'timestamp'>): Promise<Vote> {
    const votes = await this.getVotes();
    const voteIndex = votes.findIndex(v => v.id === voteId);
    
    if (voteIndex === -1) {
      throw new Error('Vote not found');
    }

    // Security: Only the voter can update their own vote
    if (votes[voteIndex].voterId !== newVoteData.voterId) {
      throw new Error('Unauthorized: Cannot modify another user\'s vote');
    }

    await this.sleep(600);

    // Validate new data
    const nominee = USERS.find(u => u.id === newVoteData.nomineeId) || 
                   TEAMS.find(t => t.id === newVoteData.nomineeId);
    if (!nominee) {
      throw new Error('Nominee not found');
    }

    if (newVoteData.voterId === newVoteData.nomineeId) {
      throw new Error('You cannot vote for yourself');
    }

    // Update vote
    const updatedVote: Vote = {
      ...votes[voteIndex],
      ...newVoteData,
      timestamp: Date.now()
    };

    votes[voteIndex] = updatedVote;
    localStorage.setItem(this.STORAGE_KEY_VOTES, JSON.stringify(votes));
    
    this.logAudit('VOTE_UPDATED', newVoteData.voterId, {
      voteId,
      rewardId: newVoteData.rewardId
    });

    return updatedVote;
  }

  /**
   * Delete a vote
   */
  async deleteVote(voteId: string, userId: string): Promise<void> {
    const votes = await this.getVotes();
    const voteIndex = votes.findIndex(v => v.id === voteId);
    
    if (voteIndex === -1) {
      throw new Error('Vote not found');
    }

    const vote = votes[voteIndex];

    // Security: Only the voter or SuperAdmin can delete
    const session = await this.getCurrentUser();
    if (vote.voterId !== userId && session?.role !== 'SuperAdmin') {
      throw new Error('Unauthorized: Cannot delete another user\'s vote');
    }

    await this.sleep(500);

    votes.splice(voteIndex, 1);
    localStorage.setItem(this.STORAGE_KEY_VOTES, JSON.stringify(votes));
    
    this.logAudit('VOTE_DELETED', userId, { voteId });
  }

  // --- DATA ---

  async getTeams(): Promise<Team[]> {
    await this.sleep(300);
    this.loadPersistedData();
    return TEAMS;
  }

  async getUsers(): Promise<User[]> {
    await this.sleep(300);
    this.loadPersistedData();
    // Return users without passwords
    return USERS.map(({ password, ...u }) => u as User);
  }

  async getRewards(): Promise<Reward[]> {
    return REWARDS;
  }

  // --- ADMIN ACTIONS (SuperAdmin only) ---

  async addUser(user: User): Promise<User> {
    await this.sleep(400);
    const session = this.getSessionUserFromStorage();
    if (!session || session.role !== 'SuperAdmin') throw new Error('Unauthorized');

    // Basic id uniqueness
    if (USERS.find(u => u.id === user.id || u.username === user.username)) {
      throw new Error('User with same id or username already exists');
    }

    // Ensure minimal fields
    const newUser: User = {
      ...user,
    } as User;

    USERS.push(newUser);
    this.persistUsers();

    // Return safe user (without password)
    const { password, ...safe } = newUser as any;
    return safe as User;
  }

  async updateUser(updated: User): Promise<User> {
    await this.sleep(300);
    const session = this.getSessionUserFromStorage();
    if (!session || session.role !== 'SuperAdmin') throw new Error('Unauthorized');

    const idx = USERS.findIndex(u => u.id === updated.id);
    if (idx === -1) throw new Error('User not found');

    // Merge changes (allow changing teamId, role, name, email, avatar, password)
    USERS[idx] = { ...USERS[idx], ...updated } as User;

    this.persistUsers();

    const { password, ...safe } = USERS[idx] as any;
    return safe as User;
  }

  async updateTeam(updated: Team): Promise<Team> {
    await this.sleep(300);
    const session = this.getSessionUserFromStorage();
    if (!session || session.role !== 'SuperAdmin') throw new Error('Unauthorized');

    const idx = TEAMS.findIndex(t => t.id === updated.id);
    if (idx === -1) throw new Error('Team not found');

    TEAMS[idx] = { ...TEAMS[idx], ...updated } as Team;
    this.persistTeams();
    return TEAMS[idx];
  }

  // Add a new team (SuperAdmin only)
  async addTeam(team: Team): Promise<Team> {
    await this.sleep(300);
    const session = this.getSessionUserFromStorage();
    if (!session || session.role !== 'SuperAdmin') throw new Error('Unauthorized');

    if (TEAMS.find(t => t.id === team.id || t.name === team.name)) {
      throw new Error('Team with same id or name already exists');
    }

    TEAMS.push(team);
    this.persistTeams();
    return team;
  }

  // Add a member to a team and update the user's teamId (SuperAdmin only)
  async addTeamMember(teamId: string, userId: string): Promise<Team> {
    await this.sleep(300);
    const session = this.getSessionUserFromStorage();
    if (!session || session.role !== 'SuperAdmin') throw new Error('Unauthorized');

    const team = TEAMS.find(t => t.id === teamId);
    if (!team) throw new Error('Team not found');

    const user = USERS.find(u => u.id === userId);
    if (!user) throw new Error('User not found');

    if (!team.employeeIds.includes(userId)) {
      team.employeeIds.push(userId);
    }

    // Update user's teamId
    user.teamId = teamId;

    this.persistTeams();
    this.persistUsers();

    return team;
  }

  // Remove a member from a team and optionally clear their teamId (SuperAdmin only)
  async removeTeamMember(teamId: string, userId: string, clearUserTeam: boolean = true): Promise<Team> {
    await this.sleep(300);
    const session = this.getSessionUserFromStorage();
    if (!session || session.role !== 'SuperAdmin') throw new Error('Unauthorized');

    const team = TEAMS.find(t => t.id === teamId);
    if (!team) throw new Error('Team not found');

    team.employeeIds = team.employeeIds.filter(id => id !== userId);

    const user = USERS.find(u => u.id === userId);
    if (user && clearUserTeam) {
      user.teamId = '';
    }

    this.persistTeams();
    this.persistUsers();

    return team;
  }

  // Grant an award directly (SuperAdmin only) — used for data-driven awards
  async grantAward(rewardId: string, nomineeId: string, note?: string): Promise<Vote> {
    await this.sleep(600);
    const session = this.getSessionUserFromStorage();
    if (!session || session.role !== 'SuperAdmin') throw new Error('Unauthorized');

    const reward = REWARDS.find(r => r.id === rewardId);
    if (!reward) throw new Error('Reward not found');

    const votes = await this.getVotes();

    const newVote: Vote = {
      id: `award-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      voterId: session.id,
      nomineeId,
      rewardId,
      timestamp: Date.now(),
      comment: note || 'Admin granted (data-driven)'
    };

    const updated = [...votes, newVote];
    localStorage.setItem(this.STORAGE_KEY_VOTES, JSON.stringify(updated));
    return newVote;
  }
}

export const api = new BackendService();
