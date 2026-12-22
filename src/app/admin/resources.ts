import type { PgTable } from "drizzle-orm/pg-core";
import { articles, jobs, services, ventures } from "@/db/schema";

export type FieldType = "text" | "textarea" | "select" | "checkbox" | "number" | "datetime";

export interface Field {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  max?: number;
  rows?: number;
  help?: string;
  options?: { value: string; label: string }[];
  /** For slug fields: field to derive the slug from when left empty. */
  slugFrom?: string;
}

export interface Resource {
  label: string;
  singular: string;
  perm: string;
  table: PgTable;
  fields: Field[];
  columns: { key: string; label: string; kind?: "bool" | "date" }[];
  titleKey: string;
  touchUpdated?: boolean;
}

export const RESOURCES: Record<string, Resource> = {
  services: {
    label: "Services & capabilities",
    singular: "service",
    perm: "services",
    table: services,
    titleKey: "title",
    columns: [
      { key: "sortOrder", label: "Order" },
      { key: "title", label: "Title" },
      { key: "published", label: "Live", kind: "bool" },
    ],
    fields: [
      { name: "title", label: "Title", type: "text", required: true, max: 160 },
      { name: "description", label: "Description", type: "textarea", required: true, max: 1200, rows: 4 },
      { name: "sortOrder", label: "Sort order", type: "number", help: "Lower numbers appear first." },
      { name: "published", label: "Published", type: "checkbox" },
    ],
  },
  ventures: {
    label: "Ventures",
    singular: "venture",
    perm: "ventures",
    table: ventures,
    titleKey: "name",
    columns: [
      { key: "name", label: "Venture" },
      { key: "status", label: "Status" },
      { key: "published", label: "Live", kind: "bool" },
    ],
    fields: [
      { name: "name", label: "Name", type: "text", required: true, max: 120 },
      { name: "slug", label: "Slug", type: "text", slugFrom: "name", max: 80, help: "Used in URLs. Leave blank to generate from the name." },
      { name: "tagline", label: "Tagline", type: "text", max: 200 },
      { name: "description", label: "Description", type: "textarea", required: true, max: 2000, rows: 5 },
      {
        name: "status",
        label: "Status",
        type: "select",
        required: true,
        help: "Be accurate — 'Launched' should only be used for a venture that is live.",
        options: [
          { value: "concept", label: "Concept" },
          { value: "in_development", label: "Under development" },
          { value: "launched", label: "Launched" },
          { value: "paused", label: "Paused" },
        ],
      },
      { name: "sortOrder", label: "Sort order", type: "number" },
      { name: "published", label: "Published", type: "checkbox" },
    ],
  },
  articles: {
    label: "Insights & articles",
    singular: "article",
    perm: "articles",
    table: articles,
    titleKey: "title",
    touchUpdated: true,
    columns: [
      { key: "title", label: "Title" },
      { key: "publishedAt", label: "Published", kind: "date" },
      { key: "published", label: "Live", kind: "bool" },
    ],
    fields: [
      { name: "title", label: "Title", type: "text", required: true, max: 200 },
      { name: "slug", label: "Slug", type: "text", slugFrom: "title", max: 80, help: "Leave blank to generate from the title." },
      { name: "excerpt", label: "Excerpt", type: "textarea", max: 400, rows: 2 },
      { name: "body", label: "Body", type: "textarea", required: true, rows: 18, max: 60000, help: "Markdown-lite: ## Heading, ### Subheading, - list, **bold**, *italic*, [link](https://…)" },
      { name: "author", label: "Author", type: "text", max: 120 },
      { name: "published", label: "Published", type: "checkbox" },
      { name: "publishedAt", label: "Publish date", type: "datetime", help: "Leave blank to publish immediately when 'Published' is ticked." },
      { name: "seoTitle", label: "SEO title", type: "text", max: 120 },
      { name: "seoDescription", label: "SEO description", type: "textarea", max: 300, rows: 2 },
    ],
  },
  jobs: {
    label: "Careers & job openings",
    singular: "job opening",
    perm: "jobs",
    table: jobs,
    titleKey: "title",
    columns: [
      { key: "title", label: "Title" },
      { key: "department", label: "Department" },
      { key: "open", label: "Open", kind: "bool" },
    ],
    fields: [
      { name: "title", label: "Job title", type: "text", required: true, max: 160 },
      { name: "slug", label: "Slug", type: "text", slugFrom: "title", max: 80 },
      { name: "department", label: "Department", type: "text", max: 100 },
      { name: "location", label: "Location", type: "text", max: 100 },
      { name: "employmentType", label: "Employment type", type: "text", max: 60, help: "e.g. Full-time, Contract, Internship" },
      { name: "summary", label: "Summary", type: "textarea", max: 500, rows: 2 },
      { name: "description", label: "Full description", type: "textarea", rows: 12, max: 20000, help: "Markdown-lite supported." },
      { name: "open", label: "Open for applications", type: "checkbox" },
    ],
  },
};

export const LEGAL_SLUGS = ["privacy-policy", "terms-and-conditions"];
