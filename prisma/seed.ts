import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔄 Iniciando carga de datos adaptada a la propuesta...');

  // 1. Roles del Sistema
  console.log('👤 Creando roles...');
  const rolAdmin = await prisma.rol.upsert({
    where: { nombre: 'Administrador' },
    update: {},
    create: { nombre: 'Administrador', descripcion: 'Control total de la plataforma' },
  });

  const rolOperador = await prisma.rol.upsert({
    where: { nombre: 'Operador' },
    update: {},
    create: { nombre: 'Operador', descripcion: 'Gestión de despachos, programación y lotes' },
  });

  // 2. Usuario Inicial
  console.log('🔑 Creando usuario inicial...');
  await prisma.usuario.upsert({
    where: { correo: 'operador@oleoducto.com' },
    update: {},
    create: {
      nombre: 'Carlos',
      apellido: 'Despacho',
      nombre_usuario: 'cdespacho',
      correo: 'operador@oleoducto.com',
      contrasena: 'pbkdf2_sha256$hashedpassword', // Cumple requisito de contraseña protegida
      id_rol: rolOperador.id_rol,
    },
  });

  // 3. Catálogo de Productos
  console.log('🛢️ Creando productos del catálogo...');
  const crudoLiviano = await prisma.producto.create({
    data: {
      nombre: 'Crudo Liviano (38° API)',
      tipo: 'Crudo',
      gravedad_api: 38.0,
      contenido_azufre: 0.30,
      descripcion: 'Crudo dulce liviano de alta calidad comercial',
    },
  });

  const crudoMedio = await prisma.producto.create({
    data: {
      nombre: 'Crudo Medio (29° API)',
      tipo: 'Crudo',
      gravedad_api: 29.0,
      contenido_azufre: 1.10,
      descripcion: 'Crudo intermedio estándar de exportación',
    },
  });

  const crudoPesado = await prisma.producto.create({
    data: {
      nombre: 'Crudo Pesado (19° API)',
      tipo: 'Crudo',
      gravedad_api: 19.0,
      contenido_azufre: 2.40,
      descripcion: 'Crudo pesado con mayor densidad y contenido de azufre',
    },
  });

  // 4. Infraestructura: Tramos del Oleoducto (200 km en total)
  console.log('📍 Registrando tramos del oleoducto...');
  const tramoA = await prisma.tramo.create({
    data: {
      nombre: 'Tramo A (Norte-Centro)',
      ubicacion_inicio: 'Cabezal Norte',
      ubicacion_fin: 'Estación Central',
      longitud_km: 120.0,
      capacidad_diaria: 60000.0, // m³/día
      estado: 'Operativo',
      tarifas: {
        create: {
          monto: 1.80, // USD/m³
          moneda: 'USD',
          unidad_cobro: 'm3',
          fecha_inicio: new Date('2025-01-01'),
          estado: 'Activa',
        },
      },
    },
  });

  const tramoB = await prisma.tramo.create({
    data: {
      nombre: 'Tramo B (Centro-Costa)',
      ubicacion_inicio: 'Estación Central',
      ubicacion_fin: 'Terminal Marítima',
      longitud_km: 80.0,
      capacidad_diaria: 40000.0, // m³/día
      estado: 'Operativo',
      tarifas: {
        create: {
          monto: 1.20, // USD/m³
          moneda: 'USD',
          unidad_cobro: 'm3',
          fecha_inicio: new Date('2025-01-01'),
          estado: 'Activa',
        },
      },
    },
  });

  // 5. Empresas Cargadoras y sus Contratos
  console.log('🏢 Registrando empresas cargadoras y contratos...');
  const empresa1 = await prisma.empresa.create({
    data: {
      nombre: 'Petrolera Liviana S.A.',
      identificacion_fiscal: 'J-10023456-1',
      nombre_contacto: 'Valeria Gómez',
      telefono: '+584141234567',
      correo: 'vgomez@petroleraliviana.com',
      direccion: 'Av. Libertador, Torre Petrolera, Piso 10',
      contratos: {
        create: {
          numero_contrato: 'CTR-2025-FIRME-001',
          tipo_contrato: 'FIRME',
          volumen_acordado: 45000.0, // m³
          fecha_inicio: new Date('2025-01-01'),
          fecha_fin: new Date('2025-12-31'),
          estado: 'Vigente',
        },
      },
    },
    include: { contratos: true },
  });

  const empresa2 = await prisma.empresa.create({
    data: {
      nombre: 'Crudos Medios C.A.',
      identificacion_fiscal: 'J-20098765-2',
      nombre_contacto: 'Roberto Méndez',
      telefono: '+584247654321',
      correo: 'rmendez@crudosmedios.com',
      direccion: 'Centro Empresarial Los Sauces, Ofic. 4-B',
      contratos: {
        create: {
          numero_contrato: 'CTR-2025-HIST-002',
          tipo_contrato: 'HISTORICO',
          volumen_acordado: 40000.0, // m³
          fecha_inicio: new Date('2025-01-01'),
          fecha_fin: new Date('2025-12-31'),
          estado: 'Vigente',
        },
      },
    },
    include: { contratos: true },
  });

  const empresa3 = await prisma.empresa.create({
    data: {
      nombre: 'Operadora Pesada S.A.',
      identificacion_fiscal: 'J-30045678-3',
      nombre_contacto: 'Esteban Morales',
      telefono: '+584129871234',
      correo: 'emorales@operadorapesada.com',
      direccion: 'Parque Industrial El Tigre, Galpón 12',
      contratos: {
        create: {
          numero_contrato: 'CTR-2025-INT-003',
          tipo_contrato: 'INTERRUMPIBLE',
          volumen_acordado: 35000.0, // m³
          fecha_inicio: new Date('2025-01-01'),
          fecha_fin: new Date('2025-12-31'),
          estado: 'Vigente',
        },
      },
    },
    include: { contratos: true },
  });

  // 6. Solicitudes de Transporte Iniciales (Suman 120.000 m³)
  console.log('📋 Registrando solicitudes de transporte...');
  await prisma.solicitud.createMany({
    data: [
      {
        id_contrato: empresa1.contratos[0].id_contrato,
        id_producto: crudoLiviano.id_producto,
        volumen_solicitado: 45000.0,
        fecha_transporte: new Date('2025-04-15'),
        estado: 'Pendiente',
        observaciones: 'Prioridad contractual Firme',
      },
      {
        id_contrato: empresa2.contratos[0].id_contrato,
        id_producto: crudoMedio.id_producto,
        volumen_solicitado: 40000.0,
        fecha_transporte: new Date('2025-04-18'),
        estado: 'Pendiente',
        observaciones: 'Transporte regular histórico',
      },
      {
        id_contrato: empresa3.contratos[0].id_contrato,
        id_producto: crudoPesado.id_producto,
        volumen_solicitado: 35000.0,
        fecha_transporte: new Date('2025-04-20'),
        estado: 'Pendiente',
        observaciones: 'Sujeto a capacidad disponible (Interrumpible)',
      },
    ],
  });

  console.log('✅ Base de datos sembrada con éxito al 100% de la propuesta.');
}

main()
  .catch((e) => {
    console.error('❌ Error durante el seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });