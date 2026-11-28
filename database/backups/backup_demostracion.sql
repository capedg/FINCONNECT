-- MySQL dump 10.13  Distrib 8.0.46, for Linux (x86_64)
--
-- Host: localhost    Database: finconnect
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `bloqueos_disponibilidad`
--

DROP TABLE IF EXISTS `bloqueos_disponibilidad`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bloqueos_disponibilidad` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `organizacion_id` bigint unsigned NOT NULL,
  `profesional_id` bigint unsigned NOT NULL,
  `fecha` date NOT NULL,
  `hora_inicio` time DEFAULT NULL,
  `hora_fin` time DEFAULT NULL,
  `todo_el_dia` tinyint(1) NOT NULL DEFAULT '1',
  `motivo` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `bloqueos_disponibilidad_organizacion_id_foreign` (`organizacion_id`),
  KEY `bloqueos_disponibilidad_profesional_id_foreign` (`profesional_id`),
  CONSTRAINT `bloqueos_disponibilidad_organizacion_id_foreign` FOREIGN KEY (`organizacion_id`) REFERENCES `organizaciones` (`id`) ON DELETE CASCADE,
  CONSTRAINT `bloqueos_disponibilidad_profesional_id_foreign` FOREIGN KEY (`profesional_id`) REFERENCES `profesionales` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bloqueos_disponibilidad`
--

LOCK TABLES `bloqueos_disponibilidad` WRITE;
/*!40000 ALTER TABLE `bloqueos_disponibilidad` DISABLE KEYS */;
/*!40000 ALTER TABLE `bloqueos_disponibilidad` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cache`
--

DROP TABLE IF EXISTS `cache`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cache` (
  `key` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `value` mediumtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` int NOT NULL,
  PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cache`
--

LOCK TABLES `cache` WRITE;
/*!40000 ALTER TABLE `cache` DISABLE KEYS */;
/*!40000 ALTER TABLE `cache` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cache_locks`
--

DROP TABLE IF EXISTS `cache_locks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cache_locks` (
  `key` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `owner` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` int NOT NULL,
  PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cache_locks`
--

LOCK TABLES `cache_locks` WRITE;
/*!40000 ALTER TABLE `cache_locks` DISABLE KEYS */;
/*!40000 ALTER TABLE `cache_locks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `citas`
--

DROP TABLE IF EXISTS `citas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `citas` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `codigo_reserva` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `organizacion_id` bigint unsigned NOT NULL,
  `servicio_id` bigint unsigned NOT NULL,
  `profesional_id` bigint unsigned NOT NULL,
  `cliente_id` bigint unsigned NOT NULL,
  `fecha` date NOT NULL,
  `hora_inicio` time NOT NULL,
  `hora_fin` time NOT NULL,
  `estado` enum('pendiente','confirmada','reprogramada','cancelada','realizada','no_asistio') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'confirmada',
  `modalidad` enum('presencial','virtual') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'virtual',
  `ubicacion_o_enlace` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `notas_cliente` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `notas_internas` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `motivo_cancelacion` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `citas_codigo_reserva_unique` (`codigo_reserva`),
  KEY `citas_servicio_id_foreign` (`servicio_id`),
  KEY `citas_cliente_id_foreign` (`cliente_id`),
  KEY `citas_profesional_id_fecha_estado_index` (`profesional_id`,`fecha`,`estado`),
  KEY `citas_organizacion_id_fecha_index` (`organizacion_id`,`fecha`),
  CONSTRAINT `citas_cliente_id_foreign` FOREIGN KEY (`cliente_id`) REFERENCES `clientes` (`id`) ON DELETE CASCADE,
  CONSTRAINT `citas_organizacion_id_foreign` FOREIGN KEY (`organizacion_id`) REFERENCES `organizaciones` (`id`) ON DELETE CASCADE,
  CONSTRAINT `citas_profesional_id_foreign` FOREIGN KEY (`profesional_id`) REFERENCES `profesionales` (`id`) ON DELETE CASCADE,
  CONSTRAINT `citas_servicio_id_foreign` FOREIGN KEY (`servicio_id`) REFERENCES `servicios` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `citas`
--

LOCK TABLES `citas` WRITE;
/*!40000 ALTER TABLE `citas` DISABLE KEYS */;
INSERT INTO `citas` VALUES (1,'CONS-ALPHA1',1,1,1,1,'2026-09-28','09:00:00','10:00:00','confirmada','virtual','https://meet.google.com/abc-defg-hij','Revisión de flujo de caja proyectado para Q4.',NULL,NULL,'2026-09-27 03:56:01','2026-09-27 03:56:01'),(2,'CONS-ALPHA2',1,2,1,2,'2026-09-29','11:00:00','12:30:00','confirmada','presencial','Oficina Central Alpha - Sala Ejecutiva B','Planeación de holding empresarial y beneficios tributarios.',NULL,NULL,'2026-09-27 03:56:01','2026-09-27 03:56:01'),(3,'CONS-ALPHA3',1,3,2,3,'2026-09-27','14:00:00','14:45:00','confirmada','virtual','https://meet.google.com/xyz-uvwx-rst','Revisión urgente de cierre fiscal y retenciones.',NULL,NULL,'2026-09-27 03:56:01','2026-09-27 03:56:01'),(4,'CONS-ALPHA4',1,1,1,1,'2026-09-22','10:00:00','11:00:00','realizada','virtual','https://meet.google.com/past-meeting',NULL,'Sesión completada con éxito. Se entregó informe financiero preliminar.',NULL,'2026-09-27 03:56:01','2026-09-27 03:56:01');
/*!40000 ALTER TABLE `citas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `clientes`
--

DROP TABLE IF EXISTS `clientes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `clientes` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `organizacion_id` bigint unsigned NOT NULL,
  `user_id` bigint unsigned DEFAULT NULL,
  `nombre` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `telefono` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `documento_identidad` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `notas` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `clientes_organizacion_id_foreign` (`organizacion_id`),
  KEY `clientes_user_id_foreign` (`user_id`),
  CONSTRAINT `clientes_organizacion_id_foreign` FOREIGN KEY (`organizacion_id`) REFERENCES `organizaciones` (`id`) ON DELETE CASCADE,
  CONSTRAINT `clientes_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `usuarios` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `clientes`
--

LOCK TABLES `clientes` WRITE;
/*!40000 ALTER TABLE `clientes` DISABLE KEYS */;
INSERT INTO `clientes` VALUES (1,1,6,'Mauricio Gómez','cliente@ejemplo.com','+57 315 777 8899','CC 1020304050','Empresario del sector retail. Interesado en expansión de sucursales.','2026-09-27 03:56:01','2026-09-27 03:56:01'),(2,1,NULL,'Sofía Castillo','sofia.castillo@innovatech.com','+57 318 444 3322','NIT 900.123.456-7','Gerente General en InnovaTech Solutions.','2026-09-27 03:56:01','2026-09-27 03:56:01'),(3,1,NULL,'Roberto Vargas','roberto.vargas@holding.co','+57 312 999 1100','CC 79888999','Reestructuración de pasivos comerciales.','2026-09-27 03:56:01','2026-09-27 03:56:01');
/*!40000 ALTER TABLE `clientes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `disponibilidades`
--

DROP TABLE IF EXISTS `disponibilidades`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `disponibilidades` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `organizacion_id` bigint unsigned NOT NULL,
  `profesional_id` bigint unsigned NOT NULL,
  `dia_semana` tinyint NOT NULL,
  `hora_inicio` time NOT NULL,
  `hora_fin` time NOT NULL,
  `intervalo_minutos` int NOT NULL DEFAULT '60',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `disponibilidades_organizacion_id_foreign` (`organizacion_id`),
  KEY `disponibilidades_profesional_id_foreign` (`profesional_id`),
  CONSTRAINT `disponibilidades_organizacion_id_foreign` FOREIGN KEY (`organizacion_id`) REFERENCES `organizaciones` (`id`) ON DELETE CASCADE,
  CONSTRAINT `disponibilidades_profesional_id_foreign` FOREIGN KEY (`profesional_id`) REFERENCES `profesionales` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `disponibilidades`
--

LOCK TABLES `disponibilidades` WRITE;
/*!40000 ALTER TABLE `disponibilidades` DISABLE KEYS */;
INSERT INTO `disponibilidades` VALUES (1,1,1,1,'08:00:00','17:00:00',60,1,'2026-09-27 03:56:01','2026-09-27 03:56:01'),(2,1,1,2,'08:00:00','17:00:00',60,1,'2026-09-27 03:56:01','2026-09-27 03:56:01'),(3,1,1,3,'08:00:00','17:00:00',60,1,'2026-09-27 03:56:01','2026-09-27 03:56:01'),(4,1,1,4,'08:00:00','17:00:00',60,1,'2026-09-27 03:56:01','2026-09-27 03:56:01'),(5,1,1,5,'08:00:00','17:00:00',60,1,'2026-09-27 03:56:01','2026-09-27 03:56:01'),(6,1,2,1,'08:00:00','17:00:00',60,1,'2026-09-27 03:56:01','2026-09-27 03:56:01'),(7,1,2,2,'08:00:00','17:00:00',60,1,'2026-09-27 03:56:01','2026-09-27 03:56:01'),(8,1,2,3,'08:00:00','17:00:00',60,1,'2026-09-27 03:56:01','2026-09-27 03:56:01'),(9,1,2,4,'08:00:00','17:00:00',60,1,'2026-09-27 03:56:01','2026-09-27 03:56:01'),(10,1,2,5,'08:00:00','17:00:00',60,1,'2026-09-27 03:56:01','2026-09-27 03:56:01');
/*!40000 ALTER TABLE `disponibilidades` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `failed_jobs`
--

DROP TABLE IF EXISTS `failed_jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `failed_jobs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `uuid` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `connection` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `queue` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `exception` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `failed_jobs`
--

LOCK TABLES `failed_jobs` WRITE;
/*!40000 ALTER TABLE `failed_jobs` DISABLE KEYS */;
/*!40000 ALTER TABLE `failed_jobs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `historial_citas`
--

DROP TABLE IF EXISTS `historial_citas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `historial_citas` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `organizacion_id` bigint unsigned NOT NULL,
  `cita_id` bigint unsigned NOT NULL,
  `user_id` bigint unsigned DEFAULT NULL,
  `accion` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `datos_anteriores` json DEFAULT NULL,
  `datos_nuevos` json DEFAULT NULL,
  `created_at` timestamp NOT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`,`created_at`),
  KEY `historial_citas_organizacion_id_foreign` (`organizacion_id`),
  KEY `historial_citas_cita_id_foreign` (`cita_id`),
  KEY `historial_citas_user_id_foreign` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
/*!50100 PARTITION BY RANGE (unix_timestamp(`created_at`))
(PARTITION p202610 VALUES LESS THAN (1793491200) ENGINE = InnoDB,
 PARTITION p202611 VALUES LESS THAN (1796083200) ENGINE = InnoDB,
 PARTITION p202612 VALUES LESS THAN (1798761600) ENGINE = InnoDB,
 PARTITION p_futuro VALUES LESS THAN MAXVALUE ENGINE = InnoDB) */;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `historial_citas`
--

LOCK TABLES `historial_citas` WRITE;
/*!40000 ALTER TABLE `historial_citas` DISABLE KEYS */;
INSERT INTO `historial_citas` VALUES (1,1,1,3,'creada','Cita reservada en el sistema con código CONS-ALPHA1',NULL,'{\"id\": 1, \"fecha\": \"2026-09-28\", \"estado\": \"confirmada\", \"hora_fin\": \"10:00:00\", \"modalidad\": \"virtual\", \"cliente_id\": 1, \"created_at\": \"2026-09-27T03:56:01.000000Z\", \"updated_at\": \"2026-09-27T03:56:01.000000Z\", \"hora_inicio\": \"09:00:00\", \"servicio_id\": 1, \"notas_cliente\": \"Revisión de flujo de caja proyectado para Q4.\", \"codigo_reserva\": \"CONS-ALPHA1\", \"profesional_id\": 1, \"organizacion_id\": 1, \"ubicacion_o_enlace\": \"https://meet.google.com/abc-defg-hij\"}','2026-09-27 03:56:01','2026-09-27 03:56:01'),(2,1,2,3,'creada','Cita reservada en el sistema con código CONS-ALPHA2',NULL,'{\"id\": 2, \"fecha\": \"2026-09-29\", \"estado\": \"confirmada\", \"hora_fin\": \"12:30:00\", \"modalidad\": \"presencial\", \"cliente_id\": 2, \"created_at\": \"2026-09-27T03:56:01.000000Z\", \"updated_at\": \"2026-09-27T03:56:01.000000Z\", \"hora_inicio\": \"11:00:00\", \"servicio_id\": 2, \"notas_cliente\": \"Planeación de holding empresarial y beneficios tributarios.\", \"codigo_reserva\": \"CONS-ALPHA2\", \"profesional_id\": 1, \"organizacion_id\": 1, \"ubicacion_o_enlace\": \"Oficina Central Alpha - Sala Ejecutiva B\"}','2026-09-27 03:56:01','2026-09-27 03:56:01'),(3,1,3,3,'creada','Cita reservada en el sistema con código CONS-ALPHA3',NULL,'{\"id\": 3, \"fecha\": \"2026-09-27\", \"estado\": \"confirmada\", \"hora_fin\": \"14:45:00\", \"modalidad\": \"virtual\", \"cliente_id\": 3, \"created_at\": \"2026-09-27T03:56:01.000000Z\", \"updated_at\": \"2026-09-27T03:56:01.000000Z\", \"hora_inicio\": \"14:00:00\", \"servicio_id\": 3, \"notas_cliente\": \"Revisión urgente de cierre fiscal y retenciones.\", \"codigo_reserva\": \"CONS-ALPHA3\", \"profesional_id\": 2, \"organizacion_id\": 1, \"ubicacion_o_enlace\": \"https://meet.google.com/xyz-uvwx-rst\"}','2026-09-27 03:56:01','2026-09-27 03:56:01'),(4,1,4,3,'creada','Cita reservada en el sistema con código CONS-ALPHA4',NULL,'{\"id\": 4, \"fecha\": \"2026-09-22\", \"estado\": \"realizada\", \"hora_fin\": \"11:00:00\", \"modalidad\": \"virtual\", \"cliente_id\": 1, \"created_at\": \"2026-09-27T03:56:01.000000Z\", \"updated_at\": \"2026-09-27T03:56:01.000000Z\", \"hora_inicio\": \"10:00:00\", \"servicio_id\": 1, \"codigo_reserva\": \"CONS-ALPHA4\", \"notas_internas\": \"Sesión completada con éxito. Se entregó informe financiero preliminar.\", \"profesional_id\": 1, \"organizacion_id\": 1, \"ubicacion_o_enlace\": \"https://meet.google.com/past-meeting\"}','2026-09-27 03:56:01','2026-09-27 03:56:01');
/*!40000 ALTER TABLE `historial_citas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `job_batches`
--

DROP TABLE IF EXISTS `job_batches`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `job_batches` (
  `id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `total_jobs` int NOT NULL,
  `pending_jobs` int NOT NULL,
  `failed_jobs` int NOT NULL,
  `failed_job_ids` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `options` mediumtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `cancelled_at` int DEFAULT NULL,
  `created_at` int NOT NULL,
  `finished_at` int DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `job_batches`
--

LOCK TABLES `job_batches` WRITE;
/*!40000 ALTER TABLE `job_batches` DISABLE KEYS */;
/*!40000 ALTER TABLE `job_batches` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `jobs`
--

DROP TABLE IF EXISTS `jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `jobs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `queue` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `attempts` tinyint unsigned NOT NULL,
  `reserved_at` int unsigned DEFAULT NULL,
  `available_at` int unsigned NOT NULL,
  `created_at` int unsigned NOT NULL,
  PRIMARY KEY (`id`),
  KEY `jobs_queue_index` (`queue`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `jobs`
--

LOCK TABLES `jobs` WRITE;
/*!40000 ALTER TABLE `jobs` DISABLE KEYS */;
/*!40000 ALTER TABLE `jobs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `migrations`
--

DROP TABLE IF EXISTS `migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `migrations` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `migration` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `batch` int NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `migrations`
--

LOCK TABLES `migrations` WRITE;
/*!40000 ALTER TABLE `migrations` DISABLE KEYS */;
INSERT INTO `migrations` VALUES (1,'0001_01_01_000000_create_users_table',1),(2,'0001_01_01_000001_create_cache_table',1),(3,'0001_01_01_000002_create_jobs_table',1),(4,'2026_08_18_153220_add_role_to_users_table',1),(5,'2026_08_18_155603_add_phone_birthdate_to_users_table',1),(6,'2026_08_24_000001_create_saas_platform_tables',1);
/*!40000 ALTER TABLE `migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `organizaciones`
--

DROP TABLE IF EXISTS `organizaciones`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `organizaciones` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `plan_id` bigint unsigned DEFAULT NULL,
  `nombre` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `telefono` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `direccion` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `descripcion` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `logo` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `color_primario` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '#2563EB',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `configuracion` json DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `organizaciones_slug_unique` (`slug`),
  KEY `organizaciones_plan_id_foreign` (`plan_id`),
  CONSTRAINT `organizaciones_plan_id_foreign` FOREIGN KEY (`plan_id`) REFERENCES `planes` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `organizaciones`
--

LOCK TABLES `organizaciones` WRITE;
/*!40000 ALTER TABLE `organizaciones` DISABLE KEYS */;
INSERT INTO `organizaciones` VALUES (1,2,'Consultoría Financiera Alpha','alpha-finanzas','contacto@alphafinanzas.com','+57 300 123 4567','Av. Empresarial 100, Piso 12','Firma líder en asesoría financiera corporativa, planeación tributaria y estructuración patrimonial.',NULL,'#2563EB',1,NULL,'2026-09-27 03:55:59','2026-09-27 03:55:59'),(2,3,'Nexus Legal & Estrategia','nexus-legal','info@nexuslegal.com','+57 310 987 6543','Torre Financiera Norte, Of. 804','Especialistas en consultoría legal corporativa, contratos internacionales y propiedad intelectual.',NULL,'#0D9488',1,NULL,'2026-09-27 03:55:59','2026-09-27 03:55:59');
/*!40000 ALTER TABLE `organizaciones` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `password_reset_tokens`
--

DROP TABLE IF EXISTS `password_reset_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `password_reset_tokens`
--

LOCK TABLES `password_reset_tokens` WRITE;
/*!40000 ALTER TABLE `password_reset_tokens` DISABLE KEYS */;
/*!40000 ALTER TABLE `password_reset_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `planes`
--

DROP TABLE IF EXISTS `planes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `planes` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `nombre` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `precio_mensual` decimal(10,2) NOT NULL DEFAULT '0.00',
  `max_usuarios` int NOT NULL DEFAULT '5',
  `max_profesionales` int NOT NULL DEFAULT '3',
  `max_servicios` int NOT NULL DEFAULT '10',
  `max_citas_mes` int NOT NULL DEFAULT '100',
  `caracteristicas` json DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `planes_slug_unique` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `planes`
--

LOCK TABLES `planes` WRITE;
/*!40000 ALTER TABLE `planes` DISABLE KEYS */;
INSERT INTO `planes` VALUES (1,'Básico','basico','Ideal para consultores independientes y pequeñas firmas.',29.00,5,2,5,50,'[\"Agenda online\", \"Gestión de clientes\", \"Recordatorios básicos\"]',1,'2026-09-27 03:55:59','2026-09-27 03:55:59'),(2,'Profesional','profesional','Diseñado para empresas y firmas de consultoría en crecimiento.',79.00,15,8,20,250,'[\"Múltiples profesionales\", \"Página pública personalizada\", \"Historial y auditoría\", \"Prevención de solapamientos\"]',1,'2026-09-27 03:55:59','2026-09-27 03:55:59'),(3,'Empresarial','empresarial','Potencia y capacidad máxima para organizaciones consolidadas.',199.00,50,25,50,1000,'[\"Capacidad ilimitada de consultas\", \"Soporte prioritario\", \"Personalización de marca\", \"Reportes avanzados\"]',1,'2026-09-27 03:55:59','2026-09-27 03:55:59');
/*!40000 ALTER TABLE `planes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `profesional_servicio`
--

DROP TABLE IF EXISTS `profesional_servicio`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `profesional_servicio` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `profesional_id` bigint unsigned NOT NULL,
  `servicio_id` bigint unsigned NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `profesional_servicio_profesional_id_servicio_id_unique` (`profesional_id`,`servicio_id`),
  KEY `profesional_servicio_servicio_id_foreign` (`servicio_id`),
  CONSTRAINT `profesional_servicio_profesional_id_foreign` FOREIGN KEY (`profesional_id`) REFERENCES `profesionales` (`id`) ON DELETE CASCADE,
  CONSTRAINT `profesional_servicio_servicio_id_foreign` FOREIGN KEY (`servicio_id`) REFERENCES `servicios` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `profesional_servicio`
--

LOCK TABLES `profesional_servicio` WRITE;
/*!40000 ALTER TABLE `profesional_servicio` DISABLE KEYS */;
INSERT INTO `profesional_servicio` VALUES (1,1,1,'2026-09-27 03:56:01','2026-09-27 03:56:01'),(2,1,2,'2026-09-27 03:56:01','2026-09-27 03:56:01'),(3,2,2,'2026-09-27 03:56:01','2026-09-27 03:56:01'),(4,2,3,'2026-09-27 03:56:01','2026-09-27 03:56:01');
/*!40000 ALTER TABLE `profesional_servicio` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `profesionales`
--

DROP TABLE IF EXISTS `profesionales`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `profesionales` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `organizacion_id` bigint unsigned NOT NULL,
  `user_id` bigint unsigned DEFAULT NULL,
  `nombre` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `telefono` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `especialidad` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `titulo_profesional` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `biografia` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `avatar` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `profesionales_organizacion_id_foreign` (`organizacion_id`),
  KEY `profesionales_user_id_foreign` (`user_id`),
  CONSTRAINT `profesionales_organizacion_id_foreign` FOREIGN KEY (`organizacion_id`) REFERENCES `organizaciones` (`id`) ON DELETE CASCADE,
  CONSTRAINT `profesionales_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `usuarios` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `profesionales`
--

LOCK TABLES `profesionales` WRITE;
/*!40000 ALTER TABLE `profesionales` DISABLE KEYS */;
INSERT INTO `profesionales` VALUES (1,1,4,'Carlos Mendoza','carlos.mendoza@alpha.com','+57 300 333 4455','Finanzas Corporativas & Valoración','Magíster en Finanzas Cuantitativas','Más de 12 años de experiencia en banca de inversión, estructuración de capital y consultoría financiera estratégica para medianas y grandes empresas.',NULL,1,'2026-09-27 03:56:01','2026-09-27 03:56:01'),(2,1,5,'Valeria Torres','valeria.torres@alpha.com','+57 300 444 5566','Estrategia Fiscal & Auditoría','Especialista en Derecho Tributario','Consultora tributaria certificada con trayectoria en optimización fiscal corporativa y cumplimiento normativo ante entidades regulatorias.',NULL,1,'2026-09-27 03:56:01','2026-09-27 03:56:01');
/*!40000 ALTER TABLE `profesionales` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `servicios`
--

DROP TABLE IF EXISTS `servicios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `servicios` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `organizacion_id` bigint unsigned NOT NULL,
  `nombre` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `duracion_minutos` int NOT NULL DEFAULT '60',
  `precio` decimal(10,2) NOT NULL DEFAULT '0.00',
  `modalidad` enum('presencial','virtual','hibrida') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'virtual',
  `color` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '#3B82F6',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `servicios_organizacion_id_foreign` (`organizacion_id`),
  CONSTRAINT `servicios_organizacion_id_foreign` FOREIGN KEY (`organizacion_id`) REFERENCES `organizaciones` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `servicios`
--

LOCK TABLES `servicios` WRITE;
/*!40000 ALTER TABLE `servicios` DISABLE KEYS */;
INSERT INTO `servicios` VALUES (1,1,'Diagnóstico Financiero Estratégico','Evaluación integral de estados financieros, liquidez, rentabilidad y estructura de endeudamiento con plan de acción correctivo.',60,120.00,'virtual','#2563EB',1,'2026-09-27 03:56:01','2026-09-27 03:56:01'),(2,1,'Planificación Patrimonial y Tributaria','Diseño de estrategias para optimización de impuestos corporativos y protección de activos familiares y empresariales.',90,180.00,'hibrida','#7C3AED',1,'2026-09-27 03:56:01','2026-09-27 03:56:01'),(3,1,'Auditoría Contable & Control Interno','Revisión técnica de procesos contables, conciliaciones y matrices de riesgo operativo para garantizar transparencia.',45,95.00,'virtual','#059669',1,'2026-09-27 03:56:01','2026-09-27 03:56:01');
/*!40000 ALTER TABLE `servicios` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sessions`
--

DROP TABLE IF EXISTS `sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sessions` (
  `id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` bigint unsigned DEFAULT NULL,
  `ip_address` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_agent` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `last_activity` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `sessions_user_id_index` (`user_id`),
  KEY `sessions_last_activity_index` (`last_activity`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sessions`
--

LOCK TABLES `sessions` WRITE;
/*!40000 ALTER TABLE `sessions` DISABLE KEYS */;
INSERT INTO `sessions` VALUES ('2jmYSvZJdY8WlXCKrGwtRwEPKp7JeJRGBSUHrQCo',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Safari/537.36','YTozOntzOjY6Il90b2tlbiI7czo0MDoiSFVBM2FWN3NSd3hieDRucEZWUzZOdjh6alBRRkpPMXlubnRTQzQ3RCI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMCI7czo1OiJyb3V0ZSI7Tjt9czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319fQ==',1790481854),('67VZZTgRGwB9Lfa5icmbOJPMgZxJjvFNPx2sh1h9',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Safari/537.36','YToyOntzOjY6Il90b2tlbiI7czo0MDoiS2F5SGplaWl6SzFkbXEyNnRiTFZnRDJYQ2Y4MmpyYUtSMHdIejFmRSI7czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319fQ==',1790481924),('BcwwupOvbIZb2IdBn8GihQyYuBkkDJmIEArkVFeR',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Safari/537.36','YTozOntzOjY6Il90b2tlbiI7czo0MDoiNXFibWVDQkFlRzlpY0FEWmI0YUJjQmI0Nk9KMHVQZDJud1VuRmdIayI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6Mjc6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMC9sb2dpbiI7czo1OiJyb3V0ZSI7czo1OiJsb2dpbiI7fXM6NjoiX2ZsYXNoIjthOjI6e3M6Mzoib2xkIjthOjA6e31zOjM6Im5ldyI7YTowOnt9fX0=',1790482055),('ebYnUTaPxEbeSyxE7zmyc9mSJyLwkQ2LR2mkhl0N',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Safari/537.36','YTozOntzOjY6Il90b2tlbiI7czo0MDoiVDh0TTI0REpzallCRHhPUFBObkVZamg2NWozWVljZVB0T0pFZVVGaiI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6Mjc6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMC9sb2dpbiI7czo1OiJyb3V0ZSI7czo1OiJsb2dpbiI7fXM6NjoiX2ZsYXNoIjthOjI6e3M6Mzoib2xkIjthOjA6e31zOjM6Im5ldyI7YTowOnt9fX0=',1790482016);
/*!40000 ALTER TABLE `sessions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `usuarios`
--

DROP TABLE IF EXISTS `usuarios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `usuarios` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `organizacion_id` bigint unsigned DEFAULT NULL,
  `nombre` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `rol` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'user',
  `telefono` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `fecha_nacimiento` date DEFAULT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `remember_token` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `usuarios_email_unique` (`email`),
  KEY `usuarios_organizacion_id_foreign` (`organizacion_id`),
  CONSTRAINT `usuarios_organizacion_id_foreign` FOREIGN KEY (`organizacion_id`) REFERENCES `organizaciones` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `usuarios`
--

LOCK TABLES `usuarios` WRITE;
/*!40000 ALTER TABLE `usuarios` DISABLE KEYS */;
INSERT INTO `usuarios` VALUES (1,NULL,'Super Administrador','superadmin@plataforma.com','superadmin','+1 800 555 0199',NULL,NULL,'$2y$12$RZ/Sp7UUnC/GTAlyIgLgauhxlo6o1HFht8.XxEXLhRjNNLGiLN4nG',1,NULL,'2026-09-27 03:56:00','2026-09-27 03:56:00'),(2,1,'Administrador Alpha','admin@consultorias.com','admin','+57 300 111 2233','1988-04-12',NULL,'$2y$12$dQzh/5tllPGTvVzX.IIxtOfUfE3JRw.U6Ghy2LnuOFbEOAKnEpuHO',1,NULL,'2026-09-27 03:56:00','2026-09-27 03:56:00'),(3,1,'Gerencia Alpha','admin@alpha.com','admin','+57 300 222 3344',NULL,NULL,'$2y$12$IUKyuELIhNcsctK3UO.v..FCX9N45DTgZEv0XB1rOYQ.1IKrY2Iz2',1,NULL,'2026-09-27 03:56:00','2026-09-27 03:56:00'),(4,1,'Carlos Mendoza','carlos.mendoza@alpha.com','professional','+57 300 333 4455',NULL,NULL,'$2y$12$HXZzfmuNVlFU0jNycE6e2u8/TrZ.cn/toC5TtOdlqR3cONAiJ4xeG',1,NULL,'2026-09-27 03:56:00','2026-09-27 03:56:00'),(5,1,'Valeria Torres','valeria.torres@alpha.com','professional','+57 300 444 5566',NULL,NULL,'$2y$12$iwHtTCrytUnRnU8bGfEg/.AeZfRArQ0q4t3OxndESYqZn7hm7Mukq',1,NULL,'2026-09-27 03:56:00','2026-09-27 03:56:00'),(6,1,'Mauricio Gómez','cliente@ejemplo.com','client','+57 315 777 8899',NULL,NULL,'$2y$12$jIxqDsEvBTZ59gWh1aqOgOuD9UB9USCW.fzKPBHTU0oPN2qNe4/mi',1,NULL,'2026-09-27 03:56:01','2026-09-27 03:56:01'),(7,2,'Directora Nexus','admin@nexus.com','admin','+57 310 555 6677',NULL,NULL,'$2y$12$ZQusRL/MhR2Or55Fq95UUOLvsCjSu0LipihKYsV0mp13t/cyFa4zS',1,NULL,'2026-09-27 03:56:01','2026-09-27 03:56:01');
/*!40000 ALTER TABLE `usuarios` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-09-28  3:49:23
