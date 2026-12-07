import Decimal from 'decimal.js';

export interface EntradaCalidadLote {
  empresaNombre: string;
  volumenNetoM3: Decimal | number;
  gravedadApi: Decimal | number;
  porcentajeAzufre: Decimal | number;
}

export interface DetalleCompensacion {
  empresaNombre: string;
  volumenM3: Decimal;
  ajusteApiUSD: Decimal;
  ajusteAzufreUSD: Decimal;
  saldoNetoUSD: Decimal;
}

export interface CierreQualityBank {
  mediaPonderadaApi: Decimal;
  mediaPonderadaAzufre: Decimal;
  detalles: DetalleCompensacion[];
  sumaCeroComprobacion: Decimal;
}

export function liquidarBancoCalidad(
  lotes: EntradaCalidadLote[],
  tarifaAjusteApiPorGrado: Decimal | number = 0.95,
  tarifaAjusteAzufrePorPunto: Decimal | number = 1.50
): CierreQualityBank {
  const tarifaApi = new Decimal(tarifaAjusteApiPorGrado);
  const tarifaAzufre = new Decimal(tarifaAjusteAzufrePorPunto);

  const volTotal = lotes.reduce((acc, l) => acc.plus(l.volumenNetoM3), new Decimal(0));

  if (volTotal.isZero()) {
    throw new Error('El volumen total no puede ser cero');
  }

  let masaTotalApi = new Decimal(0);
  let masaTotalAzufre = new Decimal(0);

  for (const lote of lotes) {
    const v = new Decimal(lote.volumenNetoM3);
    masaTotalApi = masaTotalApi.plus(v.times(lote.gravedadApi));
    masaTotalAzufre = masaTotalAzufre.plus(v.times(lote.porcentajeAzufre));
  }

  const mediaPonderadaApi = masaTotalApi.dividedBy(volTotal);
  const mediaPonderadaAzufre = masaTotalAzufre.dividedBy(volTotal);

  const detalles: DetalleCompensacion[] = lotes.map((lote) => {
    const vol = new Decimal(lote.volumenNetoM3);
    const api = new Decimal(lote.gravedadApi);
    const azufre = new Decimal(lote.porcentajeAzufre);

    const difApi = api.minus(mediaPonderadaApi);
    const ajusteApi = vol.times(difApi).times(tarifaApi).toDecimalPlaces(2);

    const difAzufre = mediaPonderadaAzufre.minus(azufre);
    const ajusteAzufre = vol.times(difAzufre).times(tarifaAzufre).toDecimalPlaces(2);

    const saldoNeto = ajusteApi.plus(ajusteAzufre);

    return {
      empresaNombre: lote.empresaNombre,
      volumenM3: vol,
      ajusteApiUSD: ajusteApi,
      ajusteAzufreUSD: ajusteAzufre,
      saldoNetoUSD: saldoNeto,
    };
  });

  let checksum = detalles.reduce((acc, d) => acc.plus(d.saldoNetoUSD), new Decimal(0));

  if (!checksum.isZero() && detalles.length > 0) {
    const idxMayor = detalles.reduce((maxI, curr, i, arr) =>
      curr.volumenM3.greaterThan(arr[maxI].volumenM3) ? i : maxI, 0);
    detalles[idxMayor].saldoNetoUSD = detalles[idxMayor].saldoNetoUSD.minus(checksum);
    checksum = new Decimal(0);
  }

  return {
    mediaPonderadaApi: mediaPonderadaApi.toDecimalPlaces(4),
    mediaPonderadaAzufre: mediaPonderadaAzufre.toDecimalPlaces(4),
    detalles,
    sumaCeroComprobacion: checksum.toDecimalPlaces(2),
  };
}