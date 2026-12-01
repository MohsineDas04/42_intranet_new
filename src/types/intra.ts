export interface FTImageVersions {
  large?: string | null;
  medium?: string | null;
  small?: string | null;
  micro?: string | null;
}

export interface FTImage {
  link?: string | null;
  versions?: FTImageVersions;
}

export interface FTSkill {
  id: number;
  name: string;
  level: number;
}

export interface FTCursus {
  id: number;
  created_at: string;
  name: string;
  slug: string;
  kind?: string;
}

export interface FTCursusUser {
  id: number;
  begin_at: string;
  end_at: string | null;
  grade: string | null;
  level: number;
  skills: FTSkill[];
  cursus_id: number;
  has_coalition: boolean;
  blackholed_at: string | null;
  created_at: string;
  updated_at: string;
  cursus: FTCursus;
}

export interface FTProjectRef {
  id: number;
  name: string;
  slug: string;
  parent_id: number | null;
}

export interface FTProjectUser {
  id: number;
  occurrence: number;
  final_mark: number | null;
  status:
    | "finished"
    | "in_progress"
    | "searching_a_group"
    | "waiting_for_correction"
    | "creating_group"
    | "parent"
    | string;
  "validated?": boolean | null;
  current_team_id: number | null;
  project: FTProjectRef;
  cursus_ids: number[];
  marked_at: string | null;
  marked: boolean;
  retriable_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface FTAchievement {
  id: number;
  name: string;
  description: string;
  tier: "none" | "easy" | "medium" | "hard" | "challenge" | string;
  kind: string;
  visible: boolean;
  image: string | null;
  nbr_of_success: number | null;
  users_url?: string;
}

export interface FTTitle {
  id: number;
  name: string;
}

export interface FTTitleUser {
  id: number;
  user_id: number;
  title_id: number;
  selected: boolean;
  created_at: string;
  updated_at: string;
}

export interface FTCampus {
  id: number;
  name: string;
  time_zone: string;
  language?: {
    id: number;
    name: string;
    identifier: string;
  };
  users_count: number;
  vogsphere_id?: number;
  country: string;
  address?: string;
  zip?: string;
  city: string;
  website?: string;
  facebook?: string;
  twitter?: string;
  active: boolean;
  public: boolean;
  email_extension?: string;
}

export interface FTCampusUser {
  id: number;
  user_id: number;
  campus_id: number;
  is_primary: boolean;
  created_at: string;
  updated_at: string;
}

export interface FTLanguageUser {
  id: number;
  language_id: number;
  user_id: number;
  position: number;
  created_at: string;
}

export interface FTGroup {
  id: number;
  name: string;
}

export interface FTUser {
  id: number;
  email: string;
  login: string;
  first_name: string;
  last_name: string;
  usual_full_name: string | null;
  usual_first_name: string | null;
  url: string;
  phone: string | null;
  displayname: string;
  kind: string;
  image: FTImage;
  "staff?": boolean;
  correction_point: number;
  pool_month: string | null;
  pool_year: string | null;
  location: string | null;
  wallet: number;
  anonymize_date: string | null;
  data_erasure_date: string | null;
  created_at: string;
  updated_at: string;
  alumnized_at: string | null;
  "alumni?": boolean;
  "active?": boolean;
  groups: FTGroup[];
  cursus_users: FTCursusUser[];
  projects_users: FTProjectUser[];
  languages_users?: FTLanguageUser[];
  achievements: FTAchievement[];
  titles: FTTitle[];
  titles_users: FTTitleUser[];
  campus: FTCampus[];
  campus_users: FTCampusUser[];
}

export interface FTCoalition {
  id: number;
  name: string;
  slug: string;
  image_url: string | null;
  cover_url: string | null;
  color: string | null;
  score: number;
  user_id: number;
}

export interface FTCoalitionUser {
  id: number;
  coalition_id: number;
  user_id: number;
  score: number;
  rank: number;
  created_at: string;
  updated_at: string;
}

export interface FTLocation {
  id: number;
  begin_at: string;
  end_at: string | null;
  primary: boolean;
  host: string;
  campus_id: number;
}

export type FTLocationStats = Record<string, string>;

export interface FTUserSearchHit {
  id: number;
  login: string;
  displayname: string;
  first_name: string;
  last_name: string;
  usual_full_name?: string | null;
  image: FTImage;
  location: string | null;
  "active?"?: boolean;
  "alumni?"?: boolean;
  "staff?"?: boolean;
  pool_month?: string | null;
  pool_year?: string | null;
  kind?: string;
}

export interface UserProfileBundle {
  user: FTUser;
  coalitions: FTCoalition[];
  coalitionUsers: FTCoalitionUser[];
  locationStats: FTLocationStats;
  recentLocations: FTLocation[];
  fetchedAt: string;
  cached: boolean;
}

export interface SessionUser {
  id: number;
  login: string;
  displayname: string;
  imageUrl: string | null;
  campusName: string | null;
  wallet: number;
  correctionPoint: number;
  level: number | null;
  coalitionColor: string | null;
}

export interface SessionPayload {
  user: SessionUser;
  accessToken: string;
  refreshToken?: string;
  expiresAt: number;
}
