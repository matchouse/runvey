// Catalog entries shown on /new. Hard-coded until the backend serves the catalog (docs/catalog.md).
import type { IconType } from "@icons-pack/react-simple-icons";
import {
  SiClickhouse,
  SiClickhouseHex,
  SiDirectus,
  SiDirectusHex,
  SiGhost,
  SiGhostHex,
  SiGitea,
  SiGiteaHex,
  SiGrafana,
  SiGrafanaHex,
  SiMariadb,
  SiMariadbHex,
  SiMeilisearch,
  SiMeilisearchHex,
  SiMetabase,
  SiMetabaseHex,
  SiMinio,
  SiMinioHex,
  SiMongodb,
  SiMongodbHex,
  SiMysql,
  SiMysqlHex,
  SiN8n,
  SiN8nHex,
  SiPlausibleanalytics,
  SiPlausibleanalyticsHex,
  SiPocketbase,
  SiPocketbaseHex,
  SiPostgresql,
  SiPostgresqlHex,
  SiQdrant,
  SiQdrantHex,
  SiRabbitmq,
  SiRabbitmqHex,
  SiRedis,
  SiRedisHex,
  SiUmami,
  SiUmamiHex,
  SiUptimekuma,
  SiUptimekumaHex,
  SiVaultwarden,
  SiVaultwardenHex,
} from "@icons-pack/react-simple-icons";

export type CatalogItem = {
  id: string;
  name: string;
  category: string;
  icon: IconType;
  color: string;
};

// Backing services that a user's frontend/backend app depends on.
export const services: CatalogItem[] = [
  {
    id: "postgres",
    name: "PostgreSQL",
    category: "SQL",
    icon: SiPostgresql,
    color: SiPostgresqlHex,
  },
  { id: "mysql", name: "MySQL", category: "SQL", icon: SiMysql, color: SiMysqlHex },
  { id: "mariadb", name: "MariaDB", category: "SQL", icon: SiMariadb, color: SiMariadbHex },
  { id: "mongodb", name: "MongoDB", category: "Document", icon: SiMongodb, color: SiMongodbHex },
  { id: "redis", name: "Redis", category: "Cache", icon: SiRedis, color: SiRedisHex },
  {
    id: "clickhouse",
    name: "ClickHouse",
    category: "OLAP",
    icon: SiClickhouse,
    color: SiClickhouseHex,
  },
  { id: "rabbitmq", name: "RabbitMQ", category: "Queue", icon: SiRabbitmq, color: SiRabbitmqHex },
  { id: "minio", name: "MinIO", category: "Object storage", icon: SiMinio, color: SiMinioHex },
  {
    id: "meilisearch",
    name: "Meilisearch",
    category: "Search",
    icon: SiMeilisearch,
    color: SiMeilisearchHex,
  },
  { id: "qdrant", name: "Qdrant", category: "Vector", icon: SiQdrant, color: SiQdrantHex },
];

// Open-source products installable with one click.
export const apps: CatalogItem[] = [
  { id: "n8n", name: "n8n", category: "Automation", icon: SiN8n, color: SiN8nHex },
  { id: "ghost", name: "Ghost", category: "CMS", icon: SiGhost, color: SiGhostHex },
  {
    id: "plausible",
    name: "Plausible",
    category: "Analytics",
    icon: SiPlausibleanalytics,
    color: SiPlausibleanalyticsHex,
  },
  { id: "umami", name: "Umami", category: "Analytics", icon: SiUmami, color: SiUmamiHex },
  {
    id: "uptime-kuma",
    name: "Uptime Kuma",
    category: "Monitoring",
    icon: SiUptimekuma,
    color: SiUptimekumaHex,
  },
  { id: "metabase", name: "Metabase", category: "BI", icon: SiMetabase, color: SiMetabaseHex },
  {
    id: "grafana",
    name: "Grafana",
    category: "Observability",
    icon: SiGrafana,
    color: SiGrafanaHex,
  },
  { id: "gitea", name: "Gitea", category: "Git", icon: SiGitea, color: SiGiteaHex },
  { id: "directus", name: "Directus", category: "CMS", icon: SiDirectus, color: SiDirectusHex },
  {
    id: "pocketbase",
    name: "PocketBase",
    category: "Backend",
    icon: SiPocketbase,
    color: SiPocketbaseHex,
  },
  {
    id: "vaultwarden",
    name: "Vaultwarden",
    category: "Passwords",
    icon: SiVaultwarden,
    color: SiVaultwardenHex,
  },
];
