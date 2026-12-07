import Decimal from 'decimal.js';

Decimal.set({ precision: 20, rounding: Decimal.ROUND_HALF_UP });

export interface DatosMedicionCrudo {
  volumenBruto: Decimal | number;
  temperaturaF: Decimal | number;
  porcentajeBSW: Decimal | number;
}

export function calcularVolumenNetoEstandar(datos: DatosMedicionCrudo): Decimal {
  const volBruto = new Decimal(datos.volumenBruto);
  const bsw = new Decimal(datos.porcentajeBSW);
  const tempF = new Decimal(datos.temperaturaF);

  const factorCSW = new Decimal(1).minus(bsw.dividedBy(100));
  const volSinAgua = volBruto.times(factorCSW);

  const tempBase = new Decimal(60.0);
  const deltaT = tempF.minus(tempBase);
  const factorVCF = new Decimal(1).minus(new Decimal(0.00045).times(deltaT));

  return volSinAgua.times(factorVCF).toDecimalPlaces(3);
}