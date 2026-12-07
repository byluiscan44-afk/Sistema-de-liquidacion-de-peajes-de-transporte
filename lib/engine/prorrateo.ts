import Decimal from 'decimal.js';

export interface SolicitudProrrateo {
  idSolicitud: number;
  empresaNombre: string;
  tipoContrato: 'FIRME' | 'HISTORICO' | 'INTERRUMPIBLE';
  volumenSolicitado: Decimal | number;
  gravedadApi: Decimal | number;
}

export interface LoteProgramado {
  idSolicitud: number;
  empresaNombre: string;
  volumenAsignado: Decimal;
  gravedadApi: Decimal;
  ordenSecuencia: number;
}

export function ejecutarProrrateoYSecuencia(
  solicitudes: SolicitudProrrateo[],
  capacidadMaximaDucto: Decimal | number
): LoteProgramado[] {
  let capacidadRemanente = new Decimal(capacidadMaximaDucto);
  const resultado: { idSolicitud: number; empresaNombre: string; volumenAsignado: Decimal; gravedadApi: Decimal }[] = [];

  const firmes = solicitudes.filter(s => s.tipoContrato === 'FIRME');
  for (const sol of firmes) {
    const pedido = new Decimal(sol.volumenSolicitado);
    const asignado = Decimal.min(pedido, capacidadRemanente);
    resultado.push({
      idSolicitud: sol.idSolicitud,
      empresaNombre: sol.empresaNombre,
      volumenAsignado: asignado,
      gravedadApi: new Decimal(sol.gravedadApi),
    });
    capacidadRemanente = capacidadRemanente.minus(asignado);
  }

  const historicos = solicitudes.filter(s => s.tipoContrato === 'HISTORICO');
  const totalHistoricoPedido = historicos.reduce((acc, curr) => acc.plus(curr.volumenSolicitado), new Decimal(0));

  if (totalHistoricoPedido.greaterThan(0)) {
    if (capacidadRemanente.greaterThanOrEqualTo(totalHistoricoPedido)) {
      for (const sol of historicos) {
        const pedido = new Decimal(sol.volumenSolicitado);
        resultado.push({
          idSolicitud: sol.idSolicitud,
          empresaNombre: sol.empresaNombre,
          volumenAsignado: pedido,
          gravedadApi: new Decimal(sol.gravedadApi),
        });
        capacidadRemanente = capacidadRemanente.minus(pedido);
      }
    } else {
      for (const sol of historicos) {
        const pedido = new Decimal(sol.volumenSolicitado);
        const factor = pedido.dividedBy(totalHistoricoPedido);
        const asignado = capacidadRemanente.times(factor).toDecimalPlaces(3);
        resultado.push({
          idSolicitud: sol.idSolicitud,
          empresaNombre: sol.empresaNombre,
          volumenAsignado: asignado,
          gravedadApi: new Decimal(sol.gravedadApi),
        });
      }
      capacidadRemanente = new Decimal(0);
    }
  }

  const interrumpibles = solicitudes.filter(s => s.tipoContrato === 'INTERRUMPIBLE');
  const totalInterrumpiblePedido = interrumpibles.reduce((acc, curr) => acc.plus(curr.volumenSolicitado), new Decimal(0));

  if (capacidadRemanente.greaterThan(0) && totalInterrumpiblePedido.greaterThan(0)) {
    for (const sol of interrumpibles) {
      const pedido = new Decimal(sol.volumenSolicitado);
      const factor = pedido.dividedBy(totalInterrumpiblePedido);
      const asignado = capacidadRemanente.times(factor).toDecimalPlaces(3);
      resultado.push({
        idSolicitud: sol.idSolicitud,
        empresaNombre: sol.empresaNombre,
        volumenAsignado: asignado,
        gravedadApi: new Decimal(sol.gravedadApi),
      });
    }
    capacidadRemanente = new Decimal(0);
  } else {
    for (const sol of interrumpibles) {
      resultado.push({
        idSolicitud: sol.idSolicitud,
        empresaNombre: sol.empresaNombre,
        volumenAsignado: new Decimal(0),
        gravedadApi: new Decimal(sol.gravedadApi),
      });
    }
  }

  const lotesConVolumen = resultado
    .filter(r => r.volumenAsignado.greaterThan(0))
    .sort((a, b) => b.gravedadApi.minus(a.gravedadApi).toNumber());

  return lotesConVolumen.map((lote, index) => ({
    ...lote,
    ordenSecuencia: index + 1,
  }));
}