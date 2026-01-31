export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      addon_package_persona_pricing: {
        Row: {
          addon_package_id: string
          created_at: string
          id: string
          is_active: boolean
          persona: string
          price: number
          updated_at: string
        }
        Insert: {
          addon_package_id: string
          created_at?: string
          id?: string
          is_active?: boolean
          persona: string
          price?: number
          updated_at?: string
        }
        Update: {
          addon_package_id?: string
          created_at?: string
          id?: string
          is_active?: boolean
          persona?: string
          price?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "addon_package_persona_pricing_addon_package_id_fkey"
            columns: ["addon_package_id"]
            isOneToOne: false
            referencedRelation: "addon_packages"
            referencedColumns: ["id"]
          },
        ]
      }
      addon_packages: {
        Row: {
          base_price: number
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          slug: string | null
          sort_order: number
          updated_at: string
        }
        Insert: {
          base_price?: number
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          slug?: string | null
          sort_order?: number
          updated_at?: string
        }
        Update: {
          base_price?: number
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          slug?: string | null
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action: string
          changes: Json | null
          created_at: string
          id: string
          patient_id_hash: string | null
          record_id: string | null
          table_name: string | null
          user_id: string
        }
        Insert: {
          action: string
          changes?: Json | null
          created_at?: string
          id?: string
          patient_id_hash?: string | null
          record_id?: string | null
          table_name?: string | null
          user_id: string
        }
        Update: {
          action?: string
          changes?: Json | null
          created_at?: string
          id?: string
          patient_id_hash?: string | null
          record_id?: string | null
          table_name?: string | null
          user_id?: string
        }
        Relationships: []
      }
      calendar_subscriptions: {
        Row: {
          created_at: string
          ical_url: string
          id: string
          is_active: boolean
          last_synced_at: string | null
          name: string
          sync_error: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          ical_url: string
          id?: string
          is_active?: boolean
          last_synced_at?: string | null
          name: string
          sync_error?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          ical_url?: string
          id?: string
          is_active?: boolean
          last_synced_at?: string | null
          name?: string
          sync_error?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      customer_price_overrides: {
        Row: {
          addon_package_id: string | null
          created_at: string
          created_by: string | null
          custom_price: number
          id: string
          notes: string | null
          organization_id: string
          pricing_plan_id: string | null
          updated_at: string
        }
        Insert: {
          addon_package_id?: string | null
          created_at?: string
          created_by?: string | null
          custom_price: number
          id?: string
          notes?: string | null
          organization_id: string
          pricing_plan_id?: string | null
          updated_at?: string
        }
        Update: {
          addon_package_id?: string | null
          created_at?: string
          created_by?: string | null
          custom_price?: number
          id?: string
          notes?: string | null
          organization_id?: string
          pricing_plan_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_price_overrides_addon_package_id_fkey"
            columns: ["addon_package_id"]
            isOneToOne: false
            referencedRelation: "addon_packages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_price_overrides_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_price_overrides_pricing_plan_id_fkey"
            columns: ["pricing_plan_id"]
            isOneToOne: false
            referencedRelation: "pricing_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_subscriptions: {
        Row: {
          activated_at: string | null
          addon_package_id: string | null
          billing_ready_at: string | null
          billing_status: string | null
          created_at: string
          created_by: string | null
          deactivated_at: string | null
          expires_at: string | null
          fiken_invoice_id: string | null
          id: string
          locked_price: number | null
          notes: string | null
          organization_id: string
          pricing_plan_id: string | null
          status: string
          synced_at: string | null
          updated_at: string
        }
        Insert: {
          activated_at?: string | null
          addon_package_id?: string | null
          billing_ready_at?: string | null
          billing_status?: string | null
          created_at?: string
          created_by?: string | null
          deactivated_at?: string | null
          expires_at?: string | null
          fiken_invoice_id?: string | null
          id?: string
          locked_price?: number | null
          notes?: string | null
          organization_id: string
          pricing_plan_id?: string | null
          status?: string
          synced_at?: string | null
          updated_at?: string
        }
        Update: {
          activated_at?: string | null
          addon_package_id?: string | null
          billing_ready_at?: string | null
          billing_status?: string | null
          created_at?: string
          created_by?: string | null
          deactivated_at?: string | null
          expires_at?: string | null
          fiken_invoice_id?: string | null
          id?: string
          locked_price?: number | null
          notes?: string | null
          organization_id?: string
          pricing_plan_id?: string | null
          status?: string
          synced_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_subscriptions_addon_package_id_fkey"
            columns: ["addon_package_id"]
            isOneToOne: false
            referencedRelation: "addon_packages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_subscriptions_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_subscriptions_pricing_plan_id_fkey"
            columns: ["pricing_plan_id"]
            isOneToOne: false
            referencedRelation: "pricing_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      email_logs: {
        Row: {
          body_preview: string | null
          created_at: string
          direction: string
          email_type: string | null
          error_message: string | null
          from_email: string | null
          from_name: string | null
          id: string
          metadata: Json | null
          organization_id: string | null
          profile_id: string | null
          read_at: string | null
          status: string
          subject: string | null
          ticket_id: string | null
          to_email: string | null
          to_name: string | null
          updated_at: string
          webhook_response: Json | null
        }
        Insert: {
          body_preview?: string | null
          created_at?: string
          direction?: string
          email_type?: string | null
          error_message?: string | null
          from_email?: string | null
          from_name?: string | null
          id?: string
          metadata?: Json | null
          organization_id?: string | null
          profile_id?: string | null
          read_at?: string | null
          status?: string
          subject?: string | null
          ticket_id?: string | null
          to_email?: string | null
          to_name?: string | null
          updated_at?: string
          webhook_response?: Json | null
        }
        Update: {
          body_preview?: string | null
          created_at?: string
          direction?: string
          email_type?: string | null
          error_message?: string | null
          from_email?: string | null
          from_name?: string | null
          id?: string
          metadata?: Json | null
          organization_id?: string | null
          profile_id?: string | null
          read_at?: string | null
          status?: string
          subject?: string | null
          ticket_id?: string | null
          to_email?: string | null
          to_name?: string | null
          updated_at?: string
          webhook_response?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "email_logs_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_logs_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_logs_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      enterprise_pricing: {
        Row: {
          billing_interval: string
          created_at: string
          created_by: string | null
          description: string | null
          end_date: string | null
          id: string
          is_active: boolean
          monthly_price: number
          name: string
          notes: string | null
          organization_id: string
          setup_fee: number
          start_date: string
          updated_at: string
        }
        Insert: {
          billing_interval?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          end_date?: string | null
          id?: string
          is_active?: boolean
          monthly_price?: number
          name?: string
          notes?: string | null
          organization_id: string
          setup_fee?: number
          start_date?: string
          updated_at?: string
        }
        Update: {
          billing_interval?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          end_date?: string | null
          id?: string
          is_active?: boolean
          monthly_price?: number
          name?: string
          notes?: string | null
          organization_id?: string
          setup_fee?: number
          start_date?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "enterprise_pricing_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      error_logs: {
        Row: {
          created_at: string
          error_message: string | null
          error_type: string | null
          id: number
          module_name: string | null
          scenario_name: string | null
        }
        Insert: {
          created_at?: string
          error_message?: string | null
          error_type?: string | null
          id?: number
          module_name?: string | null
          scenario_name?: string | null
        }
        Update: {
          created_at?: string
          error_message?: string | null
          error_type?: string | null
          id?: number
          module_name?: string | null
          scenario_name?: string | null
        }
        Relationships: []
      }
      free_trial_usage: {
        Row: {
          created_at: string | null
          expires_at: string | null
          hours_limit: number | null
          hours_used: number | null
          id: string
          is_exhausted: boolean | null
          started_at: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          expires_at?: string | null
          hours_limit?: number | null
          hours_used?: number | null
          id?: string
          is_exhausted?: boolean | null
          started_at?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          expires_at?: string | null
          hours_limit?: number | null
          hours_used?: number | null
          id?: string
          is_exhausted?: boolean | null
          started_at?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      interactions: {
        Row: {
          created_at: string | null
          created_by: string | null
          description: string
          id: string
          interaction_type: string | null
          next_follow_up: string | null
          organization_id: string | null
          profile_id: string | null
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          description: string
          id?: string
          interaction_type?: string | null
          next_follow_up?: string | null
          organization_id?: string | null
          profile_id?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          description?: string
          id?: string
          interaction_type?: string | null
          next_follow_up?: string | null
          organization_id?: string | null
          profile_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "interactions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "interactions_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "interactions_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_lines: {
        Row: {
          created_at: string
          description: string
          gross_amount: number
          id: string
          invoice_id: string
          line_order: number
          net_amount: number
          product_code: string | null
          quantity: number
          unit_price: number
          vat_amount: number
          vat_rate: number
        }
        Insert: {
          created_at?: string
          description: string
          gross_amount: number
          id?: string
          invoice_id: string
          line_order?: number
          net_amount: number
          product_code?: string | null
          quantity?: number
          unit_price: number
          vat_amount: number
          vat_rate?: number
        }
        Update: {
          created_at?: string
          description?: string
          gross_amount?: number
          id?: string
          invoice_id?: string
          line_order?: number
          net_amount?: number
          product_code?: string | null
          quantity?: number
          unit_price?: number
          vat_amount?: number
          vat_rate?: number
        }
        Relationships: [
          {
            foreignKeyName: "invoice_lines_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      invoices: {
        Row: {
          created_at: string
          created_by: string | null
          customer_address: string | null
          customer_email: string | null
          customer_name: string | null
          document_id: string | null
          due_date: string
          fiken_id: string | null
          fiken_last_sync: string | null
          gross_amount: number
          id: string
          invoice_number: string
          invoice_reference: string | null
          issue_date: string
          net_amount: number
          notes: string | null
          organization_id: string
          our_reference: string | null
          paid_amount: number | null
          paid_date: string | null
          status: string
          synced_from_fiken: boolean | null
          updated_at: string
          vat_amount: number
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          customer_address?: string | null
          customer_email?: string | null
          customer_name?: string | null
          document_id?: string | null
          due_date: string
          fiken_id?: string | null
          fiken_last_sync?: string | null
          gross_amount?: number
          id?: string
          invoice_number: string
          invoice_reference?: string | null
          issue_date?: string
          net_amount?: number
          notes?: string | null
          organization_id: string
          our_reference?: string | null
          paid_amount?: number | null
          paid_date?: string | null
          status?: string
          synced_from_fiken?: boolean | null
          updated_at?: string
          vat_amount?: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          customer_address?: string | null
          customer_email?: string | null
          customer_name?: string | null
          document_id?: string | null
          due_date?: string
          fiken_id?: string | null
          fiken_last_sync?: string | null
          gross_amount?: number
          id?: string
          invoice_number?: string
          invoice_reference?: string | null
          issue_date?: string
          net_amount?: number
          notes?: string | null
          organization_id?: string
          our_reference?: string | null
          paid_amount?: number | null
          paid_date?: string | null
          status?: string
          synced_from_fiken?: boolean | null
          updated_at?: string
          vat_amount?: number
        }
        Relationships: [
          {
            foreignKeyName: "invoices_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "organization_documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      languages: {
        Row: {
          code: string
          created_at: string
          flag: string
          id: string
          is_active: boolean
          name: string
          native_name: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          code: string
          created_at?: string
          flag?: string
          id?: string
          is_active?: boolean
          name: string
          native_name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          flag?: string
          id?: string
          is_active?: boolean
          name?: string
          native_name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      organization_documents: {
        Row: {
          category: string | null
          created_at: string
          description: string | null
          file_name: string
          file_path: string
          file_size: number | null
          file_type: string | null
          id: string
          organization_id: string
          uploaded_by: string
        }
        Insert: {
          category?: string | null
          created_at?: string
          description?: string | null
          file_name: string
          file_path: string
          file_size?: number | null
          file_type?: string | null
          id?: string
          organization_id: string
          uploaded_by: string
        }
        Update: {
          category?: string | null
          created_at?: string
          description?: string | null
          file_name?: string
          file_path?: string
          file_size?: number | null
          file_type?: string | null
          id?: string
          organization_id?: string
          uploaded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_documents_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_plan_pricing: {
        Row: {
          created_at: string
          custom_price: number
          id: string
          organization_id: string
          pricing_plan_id: string
          updated_at: string
          use_custom_price: boolean
        }
        Insert: {
          created_at?: string
          custom_price?: number
          id?: string
          organization_id: string
          pricing_plan_id: string
          updated_at?: string
          use_custom_price?: boolean
        }
        Update: {
          created_at?: string
          custom_price?: number
          id?: string
          organization_id?: string
          pricing_plan_id?: string
          updated_at?: string
          use_custom_price?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "organization_plan_pricing_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organization_plan_pricing_pricing_plan_id_fkey"
            columns: ["pricing_plan_id"]
            isOneToOne: false
            referencedRelation: "pricing_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          account_manager_id: string | null
          billing_address: string | null
          churn_date: string | null
          churn_reason: string | null
          contract_end_date: string | null
          contract_start_date: string | null
          created_at: string
          customer_number: string | null
          default_persona: string | null
          default_professional_plan_id: string | null
          id: string
          industry_type: string | null
          internal_notes: string | null
          invoice_email: string | null
          invoice_reference: string | null
          lead_source: string | null
          mrr_value: number | null
          name: string
          next_billing_date: string | null
          organization_number: string | null
          parent_id: string | null
          personas: string[] | null
          pricing_plan_id: string | null
          primary_contact_id: string | null
          status: Database["public"]["Enums"]["customer_status"] | null
          updated_at: string
          website: string | null
        }
        Insert: {
          account_manager_id?: string | null
          billing_address?: string | null
          churn_date?: string | null
          churn_reason?: string | null
          contract_end_date?: string | null
          contract_start_date?: string | null
          created_at?: string
          customer_number?: string | null
          default_persona?: string | null
          default_professional_plan_id?: string | null
          id?: string
          industry_type?: string | null
          internal_notes?: string | null
          invoice_email?: string | null
          invoice_reference?: string | null
          lead_source?: string | null
          mrr_value?: number | null
          name: string
          next_billing_date?: string | null
          organization_number?: string | null
          parent_id?: string | null
          personas?: string[] | null
          pricing_plan_id?: string | null
          primary_contact_id?: string | null
          status?: Database["public"]["Enums"]["customer_status"] | null
          updated_at?: string
          website?: string | null
        }
        Update: {
          account_manager_id?: string | null
          billing_address?: string | null
          churn_date?: string | null
          churn_reason?: string | null
          contract_end_date?: string | null
          contract_start_date?: string | null
          created_at?: string
          customer_number?: string | null
          default_persona?: string | null
          default_professional_plan_id?: string | null
          id?: string
          industry_type?: string | null
          internal_notes?: string | null
          invoice_email?: string | null
          invoice_reference?: string | null
          lead_source?: string | null
          mrr_value?: number | null
          name?: string
          next_billing_date?: string | null
          organization_number?: string | null
          parent_id?: string | null
          personas?: string[] | null
          pricing_plan_id?: string | null
          primary_contact_id?: string | null
          status?: Database["public"]["Enums"]["customer_status"] | null
          updated_at?: string
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "organizations_account_manager_id_fkey"
            columns: ["account_manager_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organizations_default_professional_plan_id_fkey"
            columns: ["default_professional_plan_id"]
            isOneToOne: false
            referencedRelation: "pricing_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organizations_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organizations_pricing_plan_id_fkey"
            columns: ["pricing_plan_id"]
            isOneToOne: false
            referencedRelation: "pricing_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organizations_primary_contact_id_fkey"
            columns: ["primary_contact_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      price_index_history: {
        Row: {
          id: string
          price: number
          price_index_id: string
          recorded_at: string | null
          source_data: Json | null
        }
        Insert: {
          id?: string
          price: number
          price_index_id: string
          recorded_at?: string | null
          source_data?: Json | null
        }
        Update: {
          id?: string
          price?: number
          price_index_id?: string
          recorded_at?: string | null
          source_data?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "price_index_history_price_index_id_fkey"
            columns: ["price_index_id"]
            isOneToOne: false
            referencedRelation: "price_indices"
            referencedColumns: ["id"]
          },
        ]
      }
      price_indices: {
        Row: {
          base_location: string | null
          base_unit: string
          created_at: string | null
          current_price: number
          description: string | null
          icon: string | null
          id: string
          is_active: boolean | null
          last_updated_at: string | null
          name: string
          slug: string
          update_source: string | null
          updated_at: string | null
        }
        Insert: {
          base_location?: string | null
          base_unit: string
          created_at?: string | null
          current_price?: number
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          last_updated_at?: string | null
          name: string
          slug: string
          update_source?: string | null
          updated_at?: string | null
        }
        Update: {
          base_location?: string | null
          base_unit?: string
          created_at?: string | null
          current_price?: number
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          last_updated_at?: string | null
          name?: string
          slug?: string
          update_source?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      pricing_plans: {
        Row: {
          created_at: string
          cta_link: string | null
          cta_text: string | null
          description: string | null
          display_name: string | null
          features: Json
          id: string
          interval: string
          is_active: boolean
          is_popular: boolean
          name: string
          persona: string | null
          price: number
          price_includes_vat: boolean
          sort_order: number
          stripe_price_id: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          cta_link?: string | null
          cta_text?: string | null
          description?: string | null
          display_name?: string | null
          features?: Json
          id?: string
          interval?: string
          is_active?: boolean
          is_popular?: boolean
          name: string
          persona?: string | null
          price?: number
          price_includes_vat?: boolean
          sort_order?: number
          stripe_price_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          cta_link?: string | null
          cta_text?: string | null
          description?: string | null
          display_name?: string | null
          features?: Json
          id?: string
          interval?: string
          is_active?: boolean
          is_popular?: boolean
          name?: string
          persona?: string | null
          price?: number
          price_includes_vat?: boolean
          sort_order?: number
          stripe_price_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          department: string | null
          email: string | null
          external_id: string | null
          full_name: string | null
          has_completed_tutorial: boolean | null
          id: string
          identity_provider: string | null
          is_verified: boolean | null
          job_title: string | null
          marketing_opt_in: boolean | null
          notes: string | null
          occupation: string | null
          opt_in_date: string | null
          organization_id: string | null
          persona: string | null
          phone_number: string | null
          preferred_language: string | null
          pricing_plan_id: string | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          department?: string | null
          email?: string | null
          external_id?: string | null
          full_name?: string | null
          has_completed_tutorial?: boolean | null
          id?: string
          identity_provider?: string | null
          is_verified?: boolean | null
          job_title?: string | null
          marketing_opt_in?: boolean | null
          notes?: string | null
          occupation?: string | null
          opt_in_date?: string | null
          organization_id?: string | null
          persona?: string | null
          phone_number?: string | null
          preferred_language?: string | null
          pricing_plan_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          department?: string | null
          email?: string | null
          external_id?: string | null
          full_name?: string | null
          has_completed_tutorial?: boolean | null
          id?: string
          identity_provider?: string | null
          is_verified?: boolean | null
          job_title?: string | null
          marketing_opt_in?: boolean | null
          notes?: string | null
          occupation?: string | null
          opt_in_date?: string | null
          organization_id?: string | null
          persona?: string | null
          phone_number?: string | null
          preferred_language?: string | null
          pricing_plan_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_pricing_plan_id_fkey"
            columns: ["pricing_plan_id"]
            isOneToOne: false
            referencedRelation: "pricing_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      rating_followups: {
        Row: {
          assigned_to: string | null
          created_at: string
          created_by: string | null
          id: string
          notes: string | null
          resolution_summary: string | null
          resolved_at: string | null
          status: string
          ticket_id: string
          updated_at: string
        }
        Insert: {
          assigned_to?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          notes?: string | null
          resolution_summary?: string | null
          resolved_at?: string | null
          status?: string
          ticket_id: string
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          notes?: string | null
          resolution_summary?: string | null
          resolved_at?: string | null
          status?: string
          ticket_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rating_followups_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rating_followups_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rating_followups_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: true
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      student_calendar_events: {
        Row: {
          category_id: string | null
          completed_at: string | null
          created_at: string
          description: string | null
          end_time: string | null
          external_uid: string | null
          id: string
          is_all_day: boolean | null
          is_completed: boolean | null
          is_important: boolean | null
          is_recommendation: boolean | null
          recommendation_type: string | null
          session_id: string | null
          start_time: string
          subject_id: string | null
          subscription_id: string | null
          theme_id: string | null
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          category_id?: string | null
          completed_at?: string | null
          created_at?: string
          description?: string | null
          end_time?: string | null
          external_uid?: string | null
          id?: string
          is_all_day?: boolean | null
          is_completed?: boolean | null
          is_important?: boolean | null
          is_recommendation?: boolean | null
          recommendation_type?: string | null
          session_id?: string | null
          start_time: string
          subject_id?: string | null
          subscription_id?: string | null
          theme_id?: string | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category_id?: string | null
          completed_at?: string | null
          created_at?: string
          description?: string | null
          end_time?: string | null
          external_uid?: string | null
          id?: string
          is_all_day?: boolean | null
          is_completed?: boolean | null
          is_important?: boolean | null
          is_recommendation?: boolean | null
          recommendation_type?: string | null
          session_id?: string | null
          start_time?: string
          subject_id?: string | null
          subscription_id?: string | null
          theme_id?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_calendar_events_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "student_event_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_calendar_events_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "student_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_calendar_events_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "student_subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_calendar_events_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "calendar_subscriptions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_calendar_events_theme_id_fkey"
            columns: ["theme_id"]
            isOneToOne: false
            referencedRelation: "student_themes"
            referencedColumns: ["id"]
          },
        ]
      }
      student_event_categories: {
        Row: {
          color: string
          created_at: string
          icon: string | null
          id: string
          is_system: boolean | null
          name: string
          sort_order: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          color?: string
          created_at?: string
          icon?: string | null
          id?: string
          is_system?: boolean | null
          name: string
          sort_order?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          color?: string
          created_at?: string
          icon?: string | null
          id?: string
          is_system?: boolean | null
          name?: string
          sort_order?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      student_flashcard_progress: {
        Row: {
          card_index: number
          created_at: string
          id: string
          is_mastered: boolean
          last_seen_at: string
          seen_count: number
          session_id: string
          user_id: string
        }
        Insert: {
          card_index: number
          created_at?: string
          id?: string
          is_mastered?: boolean
          last_seen_at?: string
          seen_count?: number
          session_id: string
          user_id: string
        }
        Update: {
          card_index?: number
          created_at?: string
          id?: string
          is_mastered?: boolean
          last_seen_at?: string
          seen_count?: number
          session_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_flashcard_progress_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "student_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      student_quick_notes: {
        Row: {
          content: string
          created_at: string
          id: string
          note_type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          content?: string
          created_at?: string
          id?: string
          note_type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          note_type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      student_quiz_progress: {
        Row: {
          attempts_count: number
          best_score: number | null
          created_at: string
          id: string
          last_attempted_at: string
          session_id: string
          total_questions: number | null
          user_id: string
        }
        Insert: {
          attempts_count?: number
          best_score?: number | null
          created_at?: string
          id?: string
          last_attempted_at?: string
          session_id: string
          total_questions?: number | null
          user_id: string
        }
        Update: {
          attempts_count?: number
          best_score?: number | null
          created_at?: string
          id?: string
          last_attempted_at?: string
          session_id?: string
          total_questions?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_quiz_progress_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "student_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      student_session_documents: {
        Row: {
          created_at: string
          extracted_text: string | null
          extraction_status: string
          file_name: string
          file_path: string
          file_size: number | null
          file_type: string
          id: string
          session_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          extracted_text?: string | null
          extraction_status?: string
          file_name: string
          file_path: string
          file_size?: number | null
          file_type: string
          id?: string
          session_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          extracted_text?: string | null
          extraction_status?: string
          file_name?: string
          file_path?: string
          file_size?: number | null
          file_type?: string
          id?: string
          session_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_session_documents_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "student_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      student_sessions: {
        Row: {
          created_at: string
          duration_seconds: number | null
          flashcards: Json | null
          glossary: string | null
          glossary_json: Json | null
          group_work: string | null
          id: string
          is_completed: boolean | null
          lecture_notes: string | null
          note_type: string | null
          organization_id: string | null
          quiz: string | null
          session_date: string | null
          session_id: string | null
          speaker: string | null
          status: string | null
          study_group: string | null
          study_technique: string | null
          subject_name: string | null
          target_language: string | null
          theme_id: string | null
          title: string | null
          transcription: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          duration_seconds?: number | null
          flashcards?: Json | null
          glossary?: string | null
          glossary_json?: Json | null
          group_work?: string | null
          id?: string
          is_completed?: boolean | null
          lecture_notes?: string | null
          note_type?: string | null
          organization_id?: string | null
          quiz?: string | null
          session_date?: string | null
          session_id?: string | null
          speaker?: string | null
          status?: string | null
          study_group?: string | null
          study_technique?: string | null
          subject_name?: string | null
          target_language?: string | null
          theme_id?: string | null
          title?: string | null
          transcription?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          duration_seconds?: number | null
          flashcards?: Json | null
          glossary?: string | null
          glossary_json?: Json | null
          group_work?: string | null
          id?: string
          is_completed?: boolean | null
          lecture_notes?: string | null
          note_type?: string | null
          organization_id?: string | null
          quiz?: string | null
          session_date?: string | null
          session_id?: string | null
          speaker?: string | null
          status?: string | null
          study_group?: string | null
          study_technique?: string | null
          subject_name?: string | null
          target_language?: string | null
          theme_id?: string | null
          title?: string | null
          transcription?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_sessions_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_sessions_theme_id_fkey"
            columns: ["theme_id"]
            isOneToOne: false
            referencedRelation: "student_themes"
            referencedColumns: ["id"]
          },
        ]
      }
      student_subjects: {
        Row: {
          color: string | null
          created_at: string
          id: string
          name: string
          updated_at: string
          user_id: string
        }
        Insert: {
          color?: string | null
          created_at?: string
          id?: string
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          color?: string | null
          created_at?: string
          id?: string
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      student_subscription_plans: {
        Row: {
          created_at: string | null
          display_name: string | null
          features: Json | null
          id: string
          interval: string
          interval_count: number | null
          is_active: boolean | null
          is_recurring: boolean | null
          name: string
          price_index_id: string | null
          price_multiplier: number | null
          slug: string
          sort_order: number | null
          stripe_price_id: string | null
          stripe_product_id: string | null
          updated_at: string | null
          usage_limit_hours: number | null
          usage_period: string | null
        }
        Insert: {
          created_at?: string | null
          display_name?: string | null
          features?: Json | null
          id?: string
          interval: string
          interval_count?: number | null
          is_active?: boolean | null
          is_recurring?: boolean | null
          name: string
          price_index_id?: string | null
          price_multiplier?: number | null
          slug: string
          sort_order?: number | null
          stripe_price_id?: string | null
          stripe_product_id?: string | null
          updated_at?: string | null
          usage_limit_hours?: number | null
          usage_period?: string | null
        }
        Update: {
          created_at?: string | null
          display_name?: string | null
          features?: Json | null
          id?: string
          interval?: string
          interval_count?: number | null
          is_active?: boolean | null
          is_recurring?: boolean | null
          name?: string
          price_index_id?: string | null
          price_multiplier?: number | null
          slug?: string
          sort_order?: number | null
          stripe_price_id?: string | null
          stripe_product_id?: string | null
          updated_at?: string | null
          usage_limit_hours?: number | null
          usage_period?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "student_subscription_plans_price_index_id_fkey"
            columns: ["price_index_id"]
            isOneToOne: false
            referencedRelation: "price_indices"
            referencedColumns: ["id"]
          },
        ]
      }
      student_team_chat: {
        Row: {
          created_at: string
          id: string
          mentions: string[] | null
          message: string
          team_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          mentions?: string[] | null
          message: string
          team_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          mentions?: string[] | null
          message?: string
          team_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_team_chat_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "student_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      student_team_chat_reactions: {
        Row: {
          created_at: string
          emoji: string
          id: string
          message_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          emoji: string
          id?: string
          message_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          emoji?: string
          id?: string
          message_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_team_chat_reactions_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "student_team_chat"
            referencedColumns: ["id"]
          },
        ]
      }
      student_team_chat_read_status: {
        Row: {
          created_at: string
          id: string
          last_read_at: string
          team_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          last_read_at?: string
          team_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          last_read_at?: string
          team_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_team_chat_read_status_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "student_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      student_team_document_shares: {
        Row: {
          created_at: string
          document_id: string
          id: string
          shared_by: string
          team_id: string
        }
        Insert: {
          created_at?: string
          document_id: string
          id?: string
          shared_by: string
          team_id: string
        }
        Update: {
          created_at?: string
          document_id?: string
          id?: string
          shared_by?: string
          team_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_team_document_shares_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "student_session_documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_team_document_shares_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "student_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      student_team_documents: {
        Row: {
          created_at: string
          description: string | null
          file_name: string
          file_path: string
          file_size: number | null
          file_type: string | null
          id: string
          team_id: string
          uploaded_by: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          file_name: string
          file_path: string
          file_size?: number | null
          file_type?: string | null
          id?: string
          team_id: string
          uploaded_by: string
        }
        Update: {
          created_at?: string
          description?: string | null
          file_name?: string
          file_path?: string
          file_size?: number | null
          file_type?: string | null
          id?: string
          team_id?: string
          uploaded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_team_documents_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "student_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      student_team_invites: {
        Row: {
          created_at: string
          email: string
          expires_at: string
          id: string
          invited_by: string
          status: string
          team_id: string
          token: string
        }
        Insert: {
          created_at?: string
          email: string
          expires_at?: string
          id?: string
          invited_by: string
          status?: string
          team_id: string
          token?: string
        }
        Update: {
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          invited_by?: string
          status?: string
          team_id?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_team_invites_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "student_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      student_team_members: {
        Row: {
          id: string
          joined_at: string
          role: Database["public"]["Enums"]["student_team_role"]
          team_id: string
          user_id: string
        }
        Insert: {
          id?: string
          joined_at?: string
          role?: Database["public"]["Enums"]["student_team_role"]
          team_id: string
          user_id: string
        }
        Update: {
          id?: string
          joined_at?: string
          role?: Database["public"]["Enums"]["student_team_role"]
          team_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_team_members_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "student_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      student_team_mention_read_status: {
        Row: {
          created_at: string | null
          id: string
          last_read_at: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          last_read_at?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          last_read_at?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      student_team_notes: {
        Row: {
          content: string | null
          created_at: string
          created_by: string
          id: string
          last_edited_by: string | null
          team_id: string
          title: string
          updated_at: string
        }
        Insert: {
          content?: string | null
          created_at?: string
          created_by: string
          id?: string
          last_edited_by?: string | null
          team_id: string
          title?: string
          updated_at?: string
        }
        Update: {
          content?: string | null
          created_at?: string
          created_by?: string
          id?: string
          last_edited_by?: string | null
          team_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_team_notes_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "student_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      student_team_quiz_achievements: {
        Row: {
          achievement_type: string
          earned_at: string
          id: string
          team_id: string
          user_id: string
        }
        Insert: {
          achievement_type: string
          earned_at?: string
          id?: string
          team_id: string
          user_id: string
        }
        Update: {
          achievement_type?: string
          earned_at?: string
          id?: string
          team_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_team_quiz_achievements_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "student_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      student_team_quiz_battles: {
        Row: {
          created_at: string
          created_by: string
          ended_at: string | null
          id: string
          mode: string
          question_count: number
          questions: Json | null
          started_at: string | null
          status: string
          team_id: string
          time_per_question: number
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by: string
          ended_at?: string | null
          id?: string
          mode: string
          question_count?: number
          questions?: Json | null
          started_at?: string | null
          status?: string
          team_id: string
          time_per_question?: number
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          ended_at?: string | null
          id?: string
          mode?: string
          question_count?: number
          questions?: Json | null
          started_at?: string | null
          status?: string
          team_id?: string
          time_per_question?: number
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_team_quiz_battles_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "student_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      student_team_quiz_leaderboard: {
        Row: {
          battles_played: number
          battles_won: number
          best_streak: number
          id: string
          team_id: string
          total_correct: number
          total_questions: number
          total_score: number
          updated_at: string
          user_id: string
        }
        Insert: {
          battles_played?: number
          battles_won?: number
          best_streak?: number
          id?: string
          team_id: string
          total_correct?: number
          total_questions?: number
          total_score?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          battles_played?: number
          battles_won?: number
          best_streak?: number
          id?: string
          team_id?: string
          total_correct?: number
          total_questions?: number
          total_score?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_team_quiz_leaderboard_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "student_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      student_team_quiz_participants: {
        Row: {
          answers: Json | null
          battle_id: string
          current_streak: number
          finished_at: string | null
          id: string
          joined_at: string
          max_streak: number
          score: number
          streak_bonus: number
          user_id: string
        }
        Insert: {
          answers?: Json | null
          battle_id: string
          current_streak?: number
          finished_at?: string | null
          id?: string
          joined_at?: string
          max_streak?: number
          score?: number
          streak_bonus?: number
          user_id: string
        }
        Update: {
          answers?: Json | null
          battle_id?: string
          current_streak?: number
          finished_at?: string | null
          id?: string
          joined_at?: string
          max_streak?: number
          score?: number
          streak_bonus?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_team_quiz_participants_battle_id_fkey"
            columns: ["battle_id"]
            isOneToOne: false
            referencedRelation: "student_team_quiz_battles"
            referencedColumns: ["id"]
          },
        ]
      }
      student_team_quiz_pool: {
        Row: {
          contributed_by: string
          created_at: string
          id: string
          session_id: string | null
          team_id: string
          team_session_id: string | null
        }
        Insert: {
          contributed_by: string
          created_at?: string
          id?: string
          session_id?: string | null
          team_id: string
          team_session_id?: string | null
        }
        Update: {
          contributed_by?: string
          created_at?: string
          id?: string
          session_id?: string | null
          team_id?: string
          team_session_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "student_team_quiz_pool_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "student_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_team_quiz_pool_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "student_teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_team_quiz_pool_team_session_id_fkey"
            columns: ["team_session_id"]
            isOneToOne: false
            referencedRelation: "student_team_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      student_team_sessions: {
        Row: {
          created_at: string
          created_by: string
          duration_seconds: number | null
          flashcards: Json | null
          glossary: string | null
          glossary_json: Json | null
          group_work: string | null
          id: string
          is_completed: boolean | null
          lecture_notes: string | null
          note_type: string | null
          quiz: string | null
          session_date: string | null
          session_id: string | null
          status: string | null
          study_group: string | null
          study_technique: string | null
          subject_name: string | null
          target_language: string | null
          team_id: string
          theme_id: string | null
          title: string | null
          transcription: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by: string
          duration_seconds?: number | null
          flashcards?: Json | null
          glossary?: string | null
          glossary_json?: Json | null
          group_work?: string | null
          id?: string
          is_completed?: boolean | null
          lecture_notes?: string | null
          note_type?: string | null
          quiz?: string | null
          session_date?: string | null
          session_id?: string | null
          status?: string | null
          study_group?: string | null
          study_technique?: string | null
          subject_name?: string | null
          target_language?: string | null
          team_id: string
          theme_id?: string | null
          title?: string | null
          transcription?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          duration_seconds?: number | null
          flashcards?: Json | null
          glossary?: string | null
          glossary_json?: Json | null
          group_work?: string | null
          id?: string
          is_completed?: boolean | null
          lecture_notes?: string | null
          note_type?: string | null
          quiz?: string | null
          session_date?: string | null
          session_id?: string | null
          status?: string | null
          study_group?: string | null
          study_technique?: string | null
          subject_name?: string | null
          target_language?: string | null
          team_id?: string
          theme_id?: string | null
          title?: string | null
          transcription?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_team_sessions_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "student_teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_team_sessions_theme_id_fkey"
            columns: ["theme_id"]
            isOneToOne: false
            referencedRelation: "student_themes"
            referencedColumns: ["id"]
          },
        ]
      }
      student_team_task_read_status: {
        Row: {
          created_at: string | null
          id: string
          last_read_at: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          last_read_at?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          last_read_at?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      student_team_tasks: {
        Row: {
          assigned_to: string | null
          completed_at: string | null
          completed_by: string | null
          created_at: string
          created_by: string
          description: string | null
          due_date: string | null
          id: string
          priority: string
          status: string
          team_id: string
          title: string
          updated_at: string
        }
        Insert: {
          assigned_to?: string | null
          completed_at?: string | null
          completed_by?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          due_date?: string | null
          id?: string
          priority?: string
          status?: string
          team_id: string
          title: string
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          completed_at?: string | null
          completed_by?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          due_date?: string | null
          id?: string
          priority?: string
          status?: string
          team_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_team_tasks_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "student_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      student_teams: {
        Row: {
          avatar_url: string | null
          created_at: string
          created_by: string
          description: string | null
          id: string
          name: string
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      student_themes: {
        Row: {
          color: string | null
          created_at: string
          id: string
          name: string
          sort_order: number | null
          subject_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          color?: string | null
          created_at?: string
          id?: string
          name: string
          sort_order?: number | null
          subject_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          color?: string | null
          created_at?: string
          id?: string
          name?: string
          sort_order?: number | null
          subject_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_themes_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "student_subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      support_tickets: {
        Row: {
          assigned_to: string | null
          category: string | null
          closed_at: string | null
          content: string | null
          created_at: string
          id: string
          organization_id: string | null
          priority: string
          profile_id: string | null
          rated_at: string | null
          rating: number | null
          rating_comment: string | null
          resolved_at: string | null
          sender_email: string
          sender_name: string | null
          status: string
          subject: string
          ticket_number: string
          updated_at: string
        }
        Insert: {
          assigned_to?: string | null
          category?: string | null
          closed_at?: string | null
          content?: string | null
          created_at?: string
          id?: string
          organization_id?: string | null
          priority?: string
          profile_id?: string | null
          rated_at?: string | null
          rating?: number | null
          rating_comment?: string | null
          resolved_at?: string | null
          sender_email: string
          sender_name?: string | null
          status?: string
          subject: string
          ticket_number: string
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          category?: string | null
          closed_at?: string | null
          content?: string | null
          created_at?: string
          id?: string
          organization_id?: string | null
          priority?: string
          profile_id?: string | null
          rated_at?: string | null
          rating?: number | null
          rating_comment?: string | null
          resolved_at?: string | null
          sender_email?: string
          sender_name?: string | null
          status?: string
          subject?: string
          ticket_number?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_tickets_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_tickets_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_tickets_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ticket_messages: {
        Row: {
          channel: string
          created_at: string
          email_log_id: string | null
          id: string
          is_internal_note: boolean
          message: string
          sender_email: string | null
          sender_id: string | null
          sender_name: string | null
          sender_type: string
          ticket_id: string
        }
        Insert: {
          channel?: string
          created_at?: string
          email_log_id?: string | null
          id?: string
          is_internal_note?: boolean
          message: string
          sender_email?: string | null
          sender_id?: string | null
          sender_name?: string | null
          sender_type: string
          ticket_id: string
        }
        Update: {
          channel?: string
          created_at?: string
          email_log_id?: string | null
          id?: string
          is_internal_note?: boolean
          message?: string
          sender_email?: string | null
          sender_id?: string | null
          sender_name?: string | null
          sender_type?: string
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ticket_messages_email_log_id_fkey"
            columns: ["email_log_id"]
            isOneToOne: false
            referencedRelation: "email_logs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_messages_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      usage_tracking: {
        Row: {
          created_at: string | null
          hours_limit: number | null
          hours_used: number | null
          id: string
          period_end: string
          period_start: string
          subscription_id: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          hours_limit?: number | null
          hours_used?: number | null
          id?: string
          period_end: string
          period_start: string
          subscription_id?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          hours_limit?: number | null
          hours_used?: number | null
          id?: string
          period_end?: string
          period_start?: string
          subscription_id?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "usage_tracking_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "user_subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      user_addon_packages: {
        Row: {
          activated_at: string
          activated_by: string | null
          addon_package_id: string
          created_at: string
          deactivated_at: string | null
          id: string
          is_active: boolean
          profile_id: string
          updated_at: string
        }
        Insert: {
          activated_at?: string
          activated_by?: string | null
          addon_package_id: string
          created_at?: string
          deactivated_at?: string | null
          id?: string
          is_active?: boolean
          profile_id: string
          updated_at?: string
        }
        Update: {
          activated_at?: string
          activated_by?: string | null
          addon_package_id?: string
          created_at?: string
          deactivated_at?: string | null
          id?: string
          is_active?: boolean
          profile_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_addon_packages_activated_by_fkey"
            columns: ["activated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_addon_packages_addon_package_id_fkey"
            columns: ["addon_package_id"]
            isOneToOne: false
            referencedRelation: "addon_packages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_addon_packages_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_subscriptions: {
        Row: {
          cancel_at_period_end: boolean | null
          cancelled_at: string | null
          created_at: string | null
          current_period_end: string | null
          current_period_start: string | null
          id: string
          locked_price: number | null
          plan_id: string
          status: string | null
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          trial_ends_at: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          cancel_at_period_end?: boolean | null
          cancelled_at?: string | null
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          locked_price?: number | null
          plan_id: string
          status?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          trial_ends_at?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          cancel_at_period_end?: boolean | null
          cancelled_at?: string | null
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          locked_price?: number | null
          plan_id?: string
          status?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          trial_ends_at?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_subscriptions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "student_subscription_plans"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      append_nordiscript_text: {
        Args: { new_content: string; row_id: string }
        Returns: undefined
      }
      can_manage_org_members: {
        Args: { _organization_id: string; _user_id: string }
        Returns: boolean
      }
      cleanup_old_email_logs: { Args: never; Returns: number }
      cleanup_old_transcription_data: { Args: never; Returns: undefined }
      generate_customer_number: { Args: never; Returns: string }
      generate_ticket_number: { Args: never; Returns: string }
      get_sub_orgs: { Args: { root_org_id: string }; Returns: string[] }
      get_user_organization_id: { Args: { _user_id: string }; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      init_student_default_categories: {
        Args: { p_user_id: string }
        Returns: undefined
      }
      is_professional: { Args: { _user_id: string }; Returns: boolean }
      is_same_organization: {
        Args: { _current_user_id: string; _target_user_id: string }
        Returns: boolean
      }
      is_team_admin: {
        Args: { _team_id: string; _user_id: string }
        Returns: boolean
      }
      is_team_member: {
        Args: { _team_id: string; _user_id: string }
        Returns: boolean
      }
      run_scheduled_cleanup: { Args: never; Returns: Json }
    }
    Enums: {
      app_role: "admin" | "user" | "super_admin" | "professional"
      customer_status: "Aktiv" | "Pauset" | "Oppsagt" | "Churned"
      student_team_role: "admin" | "member"
      subscription_plan: "Free" | "Pro" | "Enterprise"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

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
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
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
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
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
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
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
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user", "super_admin", "professional"],
      customer_status: ["Aktiv", "Pauset", "Oppsagt", "Churned"],
      student_team_role: ["admin", "member"],
      subscription_plan: ["Free", "Pro", "Enterprise"],
    },
  },
} as const
