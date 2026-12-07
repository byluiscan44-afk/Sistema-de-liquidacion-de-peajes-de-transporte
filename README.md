# 🛢️ Plataforma de Operación de Oleoductos Multiproducto & Banco de Calidad

> Plataforma web para la operadora de un oleoducto compartido multiproducto. Gestiona empresas cargadoras (*shippers*), contratos, solicitudes de transporte con prorrateo de capacidad, monitoreo kilométrico del ducto y liquidación del Banco de Calidad (*Quality Bank*) bajo principio estricto de suma cero.

[![Next.js](https://img.shields.io/badge/Next.js-15_App_Router-black?style=flat&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Supabase-336791?style=flat&logo=postgresql)](https://supabase.com/)
[![Prisma ORM](https://img.shields.io/badge/Prisma-6.4-2D3748?style=flat&logo=prisma)](https://www.prisma.io/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=flat&logo=tailwind-css)](https://tailwindcss.com/)
[![Tests Vitest](https://img.shields.io/badge/Vitest-3_Passed-6E9F18?style=flat&logo=vitest)](https://vitest.dev/)
[![Deployment](https://img.shields.io/badge/Deploy-Vercel_Ready-success?style=flat&logo=vercel)](https://oleductos-9wq3.vercel.app)

---

## 📊 Estado Actual del Proyecto (Avance al Día de Hoy)

El proyecto cuenta con el **núcleo de base de datos, motor matemático y tablero operativo desplegados y funcionales en producción**:

| Fase | Componente | Estado | Detalle del Logro |
| :---: | :--- | :---: | :--- |
| **0** | **Infraestructura & CI/CD** |  Completado | Repositorio Git centralizado, integración continua y deploy automático en **Vercel**. |
| **1** | **Base de Datos & Modelo** |  Completado | 20 tablas relacionales en **PostgreSQL (Supabase)** mediante Prisma y seed con datos del caso base. |
| **2** | **Motor de Cálculo (Core)** |  Completado | Algoritmos con `decimal.js` probados y validados al **100% en verde con Vitest** (BS&W, prorrateo y suma cero). |
| **3** | **Dashboard & Mapa Lineal** |  En Curso | Tablero principal interactivo (`page.tsx`) conectado a Supabase y visualizador visual de baches (0–200 km). |
| **4** | **CRUDs & Formularios** | ⏳ Próximo | Formularios de registro para cargadores, contratos y mediciones individuales. |
| **5** | **Alertas n8n & PDF** | ⏳ Próximo | Conexión de webhooks para excesos de agua (BS&W) y descarga de certificados de entrega. |

---

## 🧮 Motor Matemático Implementado (Validado con Vitest)

Todo cálculo crítico utiliza la librería **`decimal.js`** con 20 dígitos de precisión fija, eliminando errores de punto flotante de JavaScript:

### 1. Corrección Volumétrica (`lib/engine/volumen.ts`)
Descuenta impurezas (agua y sedimentos) y ajusta la dilatación térmica a la temperatura estándar internacional de 60°F (norma API MPMS):
$$\text{CSW} = 1 - \left( \frac{\% \text{BS\&W}}{100} \right)$$
$$\text{VCF} = 1 - \left[ 0.00045 \times (T^\circ\text{F} - 60^\circ\text{F}) \right]$$
$$\text{Volumen Neto Estándar} = V_{\text{bruto}} \times \text{CSW} \times \text{VCF}$$

### 2. Prorrateo Contractual y Secuencia (`lib/engine/prorrateo.ts`)
* **Prioridad Contractual:** Asigna cupo al 100% a contratos **Firmes**, prorratea proporcionalmente el saldo a contratos **Históricos** y restringe contratos **Interrumpibles** al remanente disponible.
* **Secuenciamiento Hidráulico:** Ordena los lotes por gravedad API descendente (Liviano $\rightarrow$ Medio $\rightarrow$ Pesado) para minimizar la degradación por transmezcla en interfaz.

### 3. Banco de Calidad - Suma Cero Exacta (`lib/engine/bancoCalidad.ts`)
Calcula la media ponderada del pool común ($\overline{\text{API}}$ y $\overline{\text{S}}$). Los cargadores de crudo pesado/alto en azufre pagan una penalización que bonifica directamente a los crudos livianos/limpios:
$$\sum_{i=1}^{n} \text{SaldoNeto}_i \equiv 0.00\text{ USD}$$

---

## 🧪 Escenario de Prueba Base Cargado en Base de Datos

El sistema ya tiene sembrada la infraestructura de prueba (**200 km de oleoducto** en 2 tramos) con un tope de **$100.000\text{ m}^3/\text{mes}$**, y la demanda recibida de **$120.000\text{ m}^3$**:

| Empresa Cargadora | Contrato | Volumen Solicitado | Calidad Inicial | Asignación Prorrateada | Calidad Pool | Balance Quality Bank |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Petrolera Liviana S.A.** | Firme | $45.000\text{ m}^3$ | 38,0° API / 0,3% S | **$45.000\text{ m}^3$** | 31,55° API | **+$166.050 USD** (Cobra) |
| **Crudos Medios C.A.** | Histórico | $40.000\text{ m}^3$ | 29,0° API / 1,1% S | **$40.000\text{ m}^3$** | 31,55° API | **-$1.000 USD** (Neutro) |
| **Operadora Pesada S.A.** | Interrumpible | $35.000\text{ m}^3$ | 19,0° API / 2,4% S | **$15.000\text{ m}^3$** | 31,55° API | **-$165.050 USD** (Paga) |
| **TOTALES DEL DUCTO** | — | **$120.000\text{ m}^3$** | — | **$100.000\text{ m}^3$** | — | **$0.00 USD** *(Suma Cero)* |

---

## 📂 Estructura Actual de Archivos

```text
├── app/
│   ├── layout.tsx             # Shell de la app y temas
│   └── page.tsx               # Dashboard principal conectado a Supabase en tiempo real
├── components/
│   ├── PipelineMap.tsx        # Barra interactiva kilométrica (0 a 200 km) y paso del Pig
│   └── ui/                    # Componentes base Tailwind / shadcn
├── lib/
│   ├── prisma.ts              # Conexión Singleton a PostgreSQL
│   └── engine/                # MOTOR MATEMÁTICO PURO (Test Driven)
│       ├── volumen.ts         # Corrección neta de BS&W y temperatura
│       ├── prorrateo.ts       # Algoritmo de prorrateo contractual y baches
│       ├── bancoCalidad.ts    # Algoritmo financiero de Quality Bank
│       └── __tests__/
│           └── motor.test.ts  # Suite de pruebas unitarias 
└── prisma/
    ├── schema.prisma          # 20 tablas relacionales 
    └── seed.ts                # Datos del escenario de prueba sembrados en Supabase