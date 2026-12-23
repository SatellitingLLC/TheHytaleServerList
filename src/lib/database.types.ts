
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "favorites": {
                  Row: {
                    "created_at": string,"server_id": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"server_id": string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"server_id"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "favorites_server_id_fkey"
      columns: ["server_id"]
isOneToOne: false
      referencedRelation: "servers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "favorites_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"media_assets": {
                  Row: {
                    "created_at": string,"created_by": string | null,"description": string,"downloads": number,"featured": boolean,"file_size": number | null,"height": number | null,"id": string,"tags": (string)[],"thumbnail_url": string | null,"title": string,"type": Database["public"]['Enums']["media_type"],"updated_at": string,"url": string,"width": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"description"?: string,"downloads"?: number,"featured"?: boolean,"file_size"?: number | null,"height"?: number | null,"id"?: string,"tags"?: (string)[],"thumbnail_url"?: string | null,"title": string,"type"?: Database["public"]['Enums']["media_type"],"updated_at"?: string,"url": string,"width"?: number | null
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"description"?: string,"downloads"?: number,"featured"?: boolean,"file_size"?: number | null,"height"?: number | null,"id"?: string,"tags"?: (string)[],"thumbnail_url"?: string | null,"title"?: string,"type"?: Database["public"]['Enums']["media_type"],"updated_at"?: string,"url"?: string,"width"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "media_assets_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"posts": {
                  Row: {
                    "author_id": string | null,"author_name": string,"category": string,"content": string,"cover_url": string | null,"created_at": string,"excerpt": string,"id": string,"post_number": number,"published": boolean,"published_at": string,"read_minutes": number,"slug": string,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "author_id"?: string | null,"author_name"?: string,"category"?: string,"content"?: string,"cover_url"?: string | null,"created_at"?: string,"excerpt"?: string,"id"?: string,"post_number"?: number,"published"?: boolean,"published_at"?: string,"read_minutes"?: number,"slug": string,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "author_id"?: string | null,"author_name"?: string,"category"?: string,"content"?: string,"cover_url"?: string | null,"created_at"?: string,"excerpt"?: string,"id"?: string,"post_number"?: number,"published"?: boolean,"published_at"?: string,"read_minutes"?: number,"slug"?: string,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "posts_author_id_fkey"
      columns: ["author_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "avatar_url": string | null,"bio": string | null,"created_at": string,"display_name": string | null,"id": string,"role": Database["public"]['Enums']["user_role"],"updated_at": string,"username": string
                  }
                  ComputedFields: never
                  Insert: {
                    "avatar_url"?: string | null,"bio"?: string | null,"created_at"?: string,"display_name"?: string | null,"id": string,"role"?: Database["public"]['Enums']["user_role"],"updated_at"?: string,"username": string
                  }
                  Update: {
                    "avatar_url"?: string | null,"bio"?: string | null,"created_at"?: string,"display_name"?: string | null,"id"?: string,"role"?: Database["public"]['Enums']["user_role"],"updated_at"?: string,"username"?: string
                  }
                  Relationships: [
                    
                  ]
                },"reviews": {
                  Row: {
                    "author_name": string,"body": string,"created_at": string,"id": string,"rating": number,"server_id": string,"title": string | null,"updated_at": string,"user_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "author_name": string,"body": string,"created_at"?: string,"id"?: string,"rating": number,"server_id": string,"title"?: string | null,"updated_at"?: string,"user_id"?: string | null
                  }
                  Update: {
                    "author_name"?: string,"body"?: string,"created_at"?: string,"id"?: string,"rating"?: number,"server_id"?: string,"title"?: string | null,"updated_at"?: string,"user_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "reviews_server_id_fkey"
      columns: ["server_id"]
isOneToOne: false
      referencedRelation: "servers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "reviews_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"server_api_keys": {
                  Row: {
                    "api_key": string,"created_at": string,"server_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "api_key"?: string,"created_at"?: string,"server_id": string
                  }
                  Update: {
                    "api_key"?: string,"created_at"?: string,"server_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "server_api_keys_server_id_fkey"
      columns: ["server_id"]
isOneToOne: true
      referencedRelation: "servers"
      referencedColumns: ["id"]
    }
                  ]
                },"server_faqs": {
                  Row: {
                    "answer": string,"created_at": string,"id": string,"question": string,"server_id": string,"sort_order": number,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "answer": string,"created_at"?: string,"id"?: string,"question": string,"server_id": string,"sort_order"?: number,"updated_at"?: string
                  }
                  Update: {
                    "answer"?: string,"created_at"?: string,"id"?: string,"question"?: string,"server_id"?: string,"sort_order"?: number,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "server_faqs_server_id_fkey"
      columns: ["server_id"]
isOneToOne: false
      referencedRelation: "servers"
      referencedColumns: ["id"]
    }
                  ]
                },"server_votifier_configs": {
                  Row: {
                    "enabled": boolean,"host": string | null,"last_attempt_at": string | null,"last_error": string | null,"last_status": string | null,"port": number,"protocol": string,"public_key": string | null,"server_id": string,"token": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "enabled"?: boolean,"host"?: string | null,"last_attempt_at"?: string | null,"last_error"?: string | null,"last_status"?: string | null,"port"?: number,"protocol"?: string,"public_key"?: string | null,"server_id": string,"token"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "enabled"?: boolean,"host"?: string | null,"last_attempt_at"?: string | null,"last_error"?: string | null,"last_status"?: string | null,"port"?: number,"protocol"?: string,"public_key"?: string | null,"server_id"?: string,"token"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "server_votifier_configs_server_id_fkey"
      columns: ["server_id"]
isOneToOne: true
      referencedRelation: "servers"
      referencedColumns: ["id"]
    }
                  ]
                },"servers": {
                  Row: {
                    "banner_url": string | null,"country_code": string,"country_name": string,"created_at": string,"description": string,"discord_url": string | null,"favorite_count": number,"featured": boolean,"icon_url": string | null,"id": string,"ip": string,"join_count": number,"last_ping_at": string,"max_players": number,"monthly_votes": number,"name": string,"owner_id": string | null,"players_online": number,"port": number | null,"published": boolean,"rating_average": number,"rating_count": number,"server_number": number,"slug": string,"sponsored": boolean,"status": string,"tagline": string,"tags": (string)[],"total_votes": number,"twitter_url": string | null,"updated_at": string,"uptime": number,"version": string,"video_url": string | null,"view_count": number,"website_url": string | null,"youtube_url": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "banner_url"?: string | null,"country_code"?: string,"country_name"?: string,"created_at"?: string,"description"?: string,"discord_url"?: string | null,"favorite_count"?: number,"featured"?: boolean,"icon_url"?: string | null,"id"?: string,"ip": string,"join_count"?: number,"last_ping_at"?: string,"max_players"?: number,"monthly_votes"?: number,"name": string,"owner_id"?: string | null,"players_online"?: number,"port"?: number | null,"published"?: boolean,"rating_average"?: number,"rating_count"?: number,"server_number"?: number,"slug": string,"sponsored"?: boolean,"status"?: string,"tagline": string,"tags"?: (string)[],"total_votes"?: number,"twitter_url"?: string | null,"updated_at"?: string,"uptime"?: number,"version"?: string,"video_url"?: string | null,"view_count"?: number,"website_url"?: string | null,"youtube_url"?: string | null
                  }
                  Update: {
                    "banner_url"?: string | null,"country_code"?: string,"country_name"?: string,"created_at"?: string,"description"?: string,"discord_url"?: string | null,"favorite_count"?: number,"featured"?: boolean,"icon_url"?: string | null,"id"?: string,"ip"?: string,"join_count"?: number,"last_ping_at"?: string,"max_players"?: number,"monthly_votes"?: number,"name"?: string,"owner_id"?: string | null,"players_online"?: number,"port"?: number | null,"published"?: boolean,"rating_average"?: number,"rating_count"?: number,"server_number"?: number,"slug"?: string,"sponsored"?: boolean,"status"?: string,"tagline"?: string,"tags"?: (string)[],"total_votes"?: number,"twitter_url"?: string | null,"updated_at"?: string,"uptime"?: number,"version"?: string,"video_url"?: string | null,"view_count"?: number,"website_url"?: string | null,"youtube_url"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "servers_owner_id_fkey"
      columns: ["owner_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"votes": {
                  Row: {
                    "claimed": boolean,"created_at": string,"id": number,"ip_hash": string,"server_id": string,"voter_name": string
                  }
                  ComputedFields: never
                  Insert: {
                    "claimed"?: boolean,"created_at"?: string,"id"?: number,"ip_hash": string,"server_id": string,"voter_name": string
                  }
                  Update: {
                    "claimed"?: boolean,"created_at"?: string,"id"?: number,"ip_hash"?: string,"server_id"?: string,"voter_name"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "votes_server_id_fkey"
      columns: ["server_id"]
isOneToOne: false
      referencedRelation: "servers"
      referencedColumns: ["id"]
    }
                  ]
                },"votifier_deliveries": {
                  Row: {
                    "attempted_at": string,"delivered_at": string | null,"error": string | null,"id": number,"protocol": string | null,"server_id": string,"status": string | null,"username": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "attempted_at"?: string,"delivered_at"?: string | null,"error"?: string | null,"id"?: number,"protocol"?: string | null,"server_id": string,"status"?: string | null,"username"?: string | null
                  }
                  Update: {
                    "attempted_at"?: string,"delivered_at"?: string | null,"error"?: string | null,"id"?: number,"protocol"?: string | null,"server_id"?: string,"status"?: string | null,"username"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "votifier_deliveries_server_id_fkey"
      columns: ["server_id"]
isOneToOne: false
      referencedRelation: "servers"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "cast_vote":
{ Args: { "p_ip_hash": string,"p_server_id": string,"p_voter_name": string }; Returns: Json
                           },
"claim_vote":
{ Args: { "p_server_id": string,"p_username": string }; Returns: number
                           },
"get_top_voters":
{ Args: { "p_limit"?: number,"p_server_id": string }; Returns: {
              "nickname": string,"votes": number
            }[]
                           },
"get_vote_status":
{ Args: { "p_server_id": string,"p_username": string }; Returns: number
                           },
"increment_media_download":
{ Args: { "p_id": string }; Returns: number
                           },
"increment_server_view":
{ Args: { "p_slug": string }; Returns: undefined
                           },
"is_admin":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"record_server_join":
{ Args: { "p_slug": string }; Returns: number
                           },
"reset_monthly_votes":
{ Args: Record<PropertyKey, never>; Returns: undefined
                           },
"reset_monthly_votes_service":
{ Args: Record<PropertyKey, never>; Returns: undefined
                           }
          }
          Enums: {
            "media_type": "banner"|"icon"|"wallpaper"|"promo","user_role": "user"|"admin"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "media_type": ["banner", "icon", "wallpaper", "promo"],"user_role": ["user", "admin"]
          }
        }
} as const
