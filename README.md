# Weedie MVP - Sistema de Gestión de Clubes

MVP de Weedie: la solución definitiva para gestionar clubes de cannabis de forma profesional y legal.

## Características Principales

### 1. Gestión de Socios
- Alta, baja y suspensión de socios
- Estados: activo, moroso, bloqueado, inactivo
- Campos personalizables (CI, email, teléfono, notas)
- Historial completo de cada socio
- Roles de usuario (admin/operador)

### 2. Membresías y Pagos
- Tipos de membresía configurables (mensual, trimestral, semestral, anual)
- Registro manual de pagos
- Control de estados de membresía
- Alertas de vencimiento automáticas
- Seguimiento de ingresos mensuales

### 3. Sistema de Reservas
- Cupos por día y franja horaria
- Confirmación automática de reservas
- Límite de reservas por socio
- Registro de asistencia
- Vista de ocupación en tiempo real

### 4. Dashboard Inteligente
- Socios activos y totales
- Ingresos del mes
- Reservas y ocupación del día
- Alertas de morosos y membresías por vencer
- Estadísticas en tiempo real

## Tecnologías

- **Frontend**: React + TypeScript + Vite
- **Estilos**: Tailwind CSS
- **Base de Datos**: Supabase (PostgreSQL)
- **Autenticación**: Supabase Auth
- **Iconos**: Lucide React

## Estructura de la Base de Datos

- `profiles` - Perfiles de usuarios autenticados
- `members` - Socios del club
- `membership_types` - Tipos de membresías
- `member_memberships` - Membresías activas de socios
- `payments` - Registro de pagos
- `booking_slots` - Configuración de horarios
- `bookings` - Reservas confirmadas

## Primeros Pasos

### 1. Crear Primera Cuenta

Al iniciar la aplicación por primera vez, necesitarás crear tu cuenta de administrador usando la consola de Supabase:

1. Ve a tu proyecto en Supabase
2. Navega a Authentication > Users
3. Crea un nuevo usuario con email y contraseña
4. Ve a Table Editor > profiles
5. Inserta un registro con:
   - `id`: el UUID del usuario creado
   - `full_name`: tu nombre
   - `role`: 'admin'

### 2. Configuración Inicial

Una vez dentro de la aplicación:

1. **Configura Socios**: Ve a la sección Socios y agrega los miembros de tu club
2. **Revisa Membresías**: Los tipos de membresía vienen preconfigurados, pero puedes modificarlos en la base de datos
3. **Configura Horarios**: Los horarios de lunes a sábado vienen preconfigurados, modifícalos según tus necesidades
4. **Asigna Membresías**: Ve a la sección Membresías y asigna membresías a tus socios
5. **Crea Reservas**: Usa el calendario de reservas para gestionar la ocupación diaria

## Flujo de Trabajo Recomendado

### Día a Día
1. Abre el Dashboard para ver las alertas y estadísticas del día
2. Revisa las reservas confirmadas para hoy
3. Marca la asistencia de los socios que lleguen
4. Registra los pagos recibidos

### Semanal
1. Revisa las membresías que están por vencer
2. Contacta a los socios morosos
3. Actualiza los estados de los socios según corresponda
4. Revisa los ingresos de la semana

### Mensual
1. Genera reporte de ingresos totales
2. Revisa la ocupación promedio
3. Identifica tendencias y patrones
4. Planifica mejoras para el próximo mes

## Seguridad y Privacidad

- Todos los datos están protegidos con Row Level Security (RLS)
- La autenticación se maneja con tokens JWT seguros
- Solo usuarios autenticados pueden acceder al sistema
- Todos los cambios quedan registrados con timestamps

## Próximos Pasos (Post-MVP)

- Integración con WhatsApp para notificaciones automáticas
- Pasarela de pagos online
- Sistema de reportes avanzados
- App móvil nativa
- Sistema de inventario
- Marketplace interno

## Soporte

Para soporte técnico o consultas sobre el sistema, contacta al equipo de desarrollo.

---

**Weedie MVP** - Ordena tu club, reduce el riesgo legal, automatiza lo repetitivo.
