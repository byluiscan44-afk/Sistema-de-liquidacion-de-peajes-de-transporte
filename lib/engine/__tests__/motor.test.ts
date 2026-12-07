import { describe, it, expect } from 'vitest';
import Decimal from 'decimal.js';
import { calcularVolumenNetoEstandar } from '../volumen';
import { ejecutarProrrateoYSecuencia } from '../prorrateo';
import { liquidarBancoCalidad } from '../bancoCalidad';

describe('Midstream Oil Engine - Suite de Pruebas de Calidad', () => {

  it('debe descontar correctamente el BS&W y corregir por temperatura a 60°F', () => {
    const resultado = calcularVolumenNetoEstandar({
      volumenBruto: 10000,
      porcentajeBSW: 1.0,
      temperaturaF: 70,
    });
    expect(resultado.toNumber()).toBe(9855.45);
  });

  it('debe priorizar contratos firmes y recortar los 120.000 m³ a 100.000 m³ exactos', () => {
    const solicitudes = [
      { idSolicitud: 1, empresaNombre: 'Petrolera Liviana S.A.', tipoContrato: 'FIRME', volumenSolicitado: 45000, gravedadApi: 38.0 },
      { idSolicitud: 2, empresaNombre: 'Crudos Medios C.A.', tipoContrato: 'HISTORICO', volumenSolicitado: 40000, gravedadApi: 29.0 },
      { idSolicitud: 3, empresaNombre: 'Operadora Pesada S.A.', tipoContrato: 'INTERRUMPIBLE', volumenSolicitado: 35000, gravedadApi: 19.0 },
    ];

    const capacidadTubo = 100000;
    const resultado = ejecutarProrrateoYSecuencia(solicitudes, capacidadTubo);

    const totalAsignado = resultado.reduce((acc, l) => acc.plus(l.volumenAsignado), new Decimal(0));
    expect(totalAsignado.toNumber()).toBe(100000);

    const liviana = resultado.find(l => l.empresaNombre === 'Petrolera Liviana S.A.');
    const medios = resultado.find(l => l.empresaNombre === 'Crudos Medios C.A.');
    const pesada = resultado.find(l => l.empresaNombre === 'Operadora Pesada S.A.');

    expect(liviana?.volumenAsignado.toNumber()).toBe(45000);
    expect(medios?.volumenAsignado.toNumber()).toBe(40000);
    expect(pesada?.volumenAsignado.toNumber()).toBe(15000);
    expect(resultado[0].empresaNombre).toBe('Petrolera Liviana S.A.');
    expect(resultado[1].empresaNombre).toBe('Crudos Medios C.A.');
    expect(resultado[2].empresaNombre).toBe('Operadora Pesada S.A.');
  });

  it('el Banco de Calidad debe resultar en 0.00 USD estricto (Zero-Sum)', () => {
    const lotes = [
      { empresaNombre: 'Petrolera Liviana S.A.', volumenNetoM3: 45000, gravedadApi: 38.0, porcentajeAzufre: 0.30 },
      { empresaNombre: 'Crudos Medios C.A.', volumenNetoM3: 40000, gravedadApi: 29.0, porcentajeAzufre: 1.10 },
      { empresaNombre: 'Operadora Pesada S.A.', volumenNetoM3: 15000, gravedadApi: 19.0, porcentajeAzufre: 2.40 },
    ];

    const liquidacion = liquidarBancoCalidad(lotes);

    expect(liquidacion.sumaCeroComprobacion.toNumber()).toBe(0.00);

    const cobroLiviana = liquidacion.detalles.find(d => d.empresaNombre === 'Petrolera Liviana S.A.');
    const pagoPesada = liquidacion.detalles.find(d => d.empresaNombre === 'Operadora Pesada S.A.');

    expect(cobroLiviana!.saldoNetoUSD.toNumber()).toBeGreaterThan(0);
    expect(pagoPesada!.saldoNetoUSD.toNumber()).toBeLessThan(0);
  });
});