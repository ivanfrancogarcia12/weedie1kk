# Configuración Inicial de Weedie

## Paso 1: Crear Usuario Administrador

Después de que las migraciones se hayan aplicado, necesitas crear tu primer usuario administrador.

### Opción A: Desde la Consola de Supabase (Recomendado)

1. Ve a tu proyecto de Supabase: https://app.supabase.com
2. Navega a **Authentication** > **Users**
3. Haz clic en **Add User** > **Create New User**
4. Ingresa:
   - Email: tu correo de administrador
   - Password: una contraseña segura
   - Confirma el email automáticamente
5. Copia el **User UID** que aparece después de crear el usuario
6. Ve a **Table Editor** > **profiles**
7. Haz clic en **Insert** > **Insert row**
8. Completa:
   - `id`: pega el User UID que copiaste
   - `full_name`: tu nombre completo
   - `role`: selecciona **admin**
9. Guarda el registro

### Opción B: Desde SQL Editor

1. Ve a tu proyecto de Supabase
2. Navega a **SQL Editor**
3. Crea un nuevo query y ejecuta:

```sql
-- IMPORTANTE: Reemplaza 'tu-email@ejemplo.com', 'TuContraseñaSegura' y 'Tu Nombre' con tus datos reales

-- Primero, necesitas crear el usuario en Authentication manualmente desde la UI
-- Luego, usa este query para crear el perfil (reemplaza el UUID con el de tu usuario)

INSERT INTO profiles (id, full_name, role)
VALUES (
  'UUID-DEL-USUARIO-AQUI', -- Reemplaza con el UUID del usuario que creaste
  'Tu Nombre',              -- Tu nombre completo
  'admin'                   -- Rol de administrador
);
```

## Paso 2: Iniciar Sesión

1. Abre la aplicación Weedie
2. Ingresa el email y contraseña que configuraste
3. Haz clic en **Iniciar sesión**

## Paso 3: Configuración Inicial del Club

### 3.1 Revisar Tipos de Membresía

La aplicación viene con 4 tipos de membresía preconfigurados:
- **Mensual**: $1,000 / 1 mes
- **Trimestral**: $2,700 / 3 meses
- **Semestral**: $5,100 / 6 meses
- **Anual**: $9,600 / 12 meses

Si necesitas modificar estos precios:
1. Ve a **SQL Editor** en Supabase
2. Ejecuta:

```sql
UPDATE membership_types
SET price = 1500  -- nuevo precio
WHERE name = 'Mensual';
```

### 3.2 Revisar Horarios de Reservas

La aplicación viene con horarios preconfigurados:
- Lunes a Viernes: 10:00-14:00, 14:00-18:00, 18:00-22:00
- Sábado: 12:00-16:00, 16:00-20:00, 20:00-00:00

Para modificar horarios:
1. Ve a **Table Editor** > **booking_slots**
2. Edita los horarios según tus necesidades
3. O desactiva slots poniendo `is_active = false`

### 3.3 Agregar Horarios Personalizados

Si necesitas agregar nuevos slots:

```sql
-- Ejemplo: Agregar slot de domingo 16:00-20:00 con capacidad 20
INSERT INTO booking_slots (day_of_week, start_time, end_time, max_capacity, is_active)
VALUES (0, '16:00', '20:00', 20, true);

-- day_of_week: 0=Domingo, 1=Lunes, 2=Martes, 3=Miércoles, 4=Jueves, 5=Viernes, 6=Sábado
```

## Paso 4: Agregar Socios

1. Ve a la sección **Socios**
2. Haz clic en **Nuevo Socio**
3. Completa la información:
   - Nombre completo (requerido)
   - Cédula de identidad (requerido)
   - Email (opcional)
   - Teléfono (opcional)
   - Fecha de alta
   - Estado (Activo por defecto)
   - Notas adicionales
4. Guarda el socio

## Paso 5: Asignar Membresías

1. Ve a la sección **Membresías**
2. Haz clic en **Nueva Membresía**
3. Selecciona:
   - El socio
   - El tipo de membresía
4. La fecha de inicio será hoy, y la fecha de fin se calculará automáticamente
5. Registra el pago recibido haciendo clic en **Registrar Pago**

## Paso 6: Crear Reservas

1. Ve a la sección **Reservas**
2. Selecciona la fecha deseada usando los botones de navegación
3. Para cada slot disponible:
   - Haz clic en **Nueva Reserva**
   - Selecciona el socio
   - Confirma la reserva
4. Cuando el socio llegue, marca su asistencia con el botón de check

## Solución de Problemas

### No puedo iniciar sesión

- Verifica que el email y contraseña sean correctos
- Asegúrate de haber creado el perfil en la tabla `profiles`
- Revisa que el rol sea 'admin' o 'operator'

### No veo datos en el dashboard

- Primero agrega al menos un socio
- Asigna al menos una membresía
- Crea al menos una reserva para hoy
- El dashboard se actualiza automáticamente al cargar

### Error al crear socio

- Verifica que la CI no esté duplicada
- Asegúrate de completar los campos requeridos (nombre y CI)

### Las reservas no aparecen

- Verifica que existan slots para el día de la semana seleccionado
- Asegúrate de que los slots estén activos (`is_active = true`)
- Revisa que la fecha esté correctamente seleccionada

## Crear Usuarios Adicionales (Operadores)

Para agregar más usuarios al sistema:

1. Crea el usuario en **Authentication** > **Users**
2. Crea su perfil en **Table Editor** > **profiles** con `role = 'operator'`
3. Comparte las credenciales de forma segura

## Datos de Prueba

Si deseas agregar datos de prueba rápidamente:

```sql
-- Agregar 3 socios de prueba
INSERT INTO members (full_name, ci, email, phone, status) VALUES
('Juan Pérez', '12345678', 'juan@example.com', '099111111', 'active'),
('María González', '87654321', 'maria@example.com', '099222222', 'active'),
('Carlos Rodríguez', '11223344', 'carlos@example.com', '099333333', 'active');
```

---

¿Necesitas ayuda? Revisa el archivo README.md para más información sobre el uso del sistema.
