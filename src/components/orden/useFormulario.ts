import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';

import { listarCatalogo, type ItemCatalogo } from '../../db/catalogo';
import { crearOrden, editarOrden, listarItems, obtenerOrden } from '../../db/ordenes';
import { obtenerVehiculo, type Vehiculo } from '../../db/vehiculos';
import { leerMonto, montoParaCampo, redondear } from '../../lib/format';
import { calcularTotales, esSoloLectura, leerKm, partidaDesdeCatalogo, validarOrden, type CampoOrden, type Partida } from '../../lib/orden';

export type ErroresOrden = Partial<Record<CampoOrden | 'general', string>>;

const conPuntos = (n: number | null | undefined) => (n == null ? '' : n.toLocaleString('es-BO').replace(/,/g, '.'));

/** Estado y reglas del formulario de la orden (recepción y edición), separado de la pantalla. */
export function useFormularioOrden(id: number | undefined, vehiculoInicial: number | undefined) {
  const db = useSQLiteContext();
  const [cargando, setCargando] = useState(true);
  const [bloqueada, setBloqueada] = useState<string | null>(null);
  const [catalogo, setCatalogo] = useState<ItemCatalogo[]>([]);
  const [vehiculo, setVehiculo] = useState<Vehiculo | null>(null);
  const [falla, setFalla] = useState('');
  const [diagnostico, setDiagnostico] = useState('');
  const [km, setKm] = useState('');
  const [combustible, setCombustible] = useState<string | null>(null);
  const [observaciones, setObservaciones] = useState('');
  const [mecanico, setMecanico] = useState('');
  const [prometido, setPrometido] = useState<string | null>(null);
  const [descuento, setDescuento] = useState('');
  const [partidas, setPartidas] = useState<Partida[]>([]);
  const [errores, setErrores] = useState<ErroresOrden>({});

  const elegirVehiculo = useCallback(
    async (vid: number) => {
      const v = await obtenerVehiculo(db, vid);
      setVehiculo(v);
      if (v?.km && !km) setKm(conPuntos(v.km));
      setErrores((e) => ({ ...e, vehiculo: undefined }));
    },
    [db, km],
  );

  useEffect(() => {
    (async () => {
      setCatalogo(await listarCatalogo(db));
      if (id == null) {
        if (vehiculoInicial) {
          const v = await obtenerVehiculo(db, vehiculoInicial);
          setVehiculo(v);
          if (v?.km) setKm(conPuntos(v.km));
        }
      } else {
        const [o, guardadas] = await Promise.all([obtenerOrden(db, id), listarItems(db, id)]);
        if (!o) setBloqueada('La orden ya no existe.');
        else {
          if (esSoloLectura(o.estado)) setBloqueada('Una orden entregada o cancelada es de solo lectura.');
          setVehiculo(await obtenerVehiculo(db, o.vehiculo_id));
          setFalla(o.falla);
          setDiagnostico(o.diagnostico ?? '');
          setKm(conPuntos(o.km_ingreso));
          setCombustible(o.combustible);
          setObservaciones(o.observaciones ?? '');
          setMecanico(o.mecanico ?? '');
          setPrometido(o.prometido_para);
          setDescuento(o.descuento ? montoParaCampo(o.descuento) : '');
          setPartidas(guardadas.map(({ tipo, descripcion, cantidad, precio, unidad, catalogo_id }) => ({ tipo, descripcion, cantidad, precio, unidad, catalogo_id })));
        }
      }
      setCargando(false);
    })().catch((e) => {
      console.error(e);
      setBloqueada('No se pudo leer la orden. Intenta de nuevo.');
      setCargando(false);
    });
  }, [db, id, vehiculoInicial]);

  /** Suma 1 a la partida que ya vino de ese ítem o agrega una copia nueva. */
  function agregarDelCatalogo(item: ItemCatalogo) {
    setPartidas((ps) => {
      const i = ps.findIndex((p) => p.catalogo_id === item.id && p.precio === item.precio && p.descripcion === item.nombre);
      if (i < 0) return [...ps, partidaDesdeCatalogo(item)];
      return ps.map((p, k) => (k === i ? { ...p, cantidad: redondear(p.cantidad + 1) } : p));
    });
  }

  function guardarPartida(p: Partida, indice: number | null) {
    setPartidas((ps) => (indice == null ? [...ps, p] : ps.map((x, k) => (k === indice ? p : x))));
  }

  const quitarPartida = (indice: number) => setPartidas((ps) => ps.filter((_, k) => k !== indice));

  const leido = descuento.trim() ? leerMonto(descuento) : 0;
  const porcentaje = Number.isFinite(leido) ? leido : 0;
  const totales = calcularTotales(partidas, porcentaje);

  /** Valida y guarda; devuelve el id o null si hay errores. */
  async function guardar(usuario: string | null): Promise<number | null> {
    const e = validarOrden({ vehiculoId: vehiculo?.id ?? null, falla, km, descuento });
    if (e) {
      setErrores({ [e.campo]: e.error });
      return null;
    }
    setErrores({});
    const datos = {
      vehiculoId: vehiculo!.id,
      falla: falla.trim(),
      diagnostico: diagnostico.trim() || null,
      km: leerKm(km),
      combustible,
      observaciones: observaciones.trim() || null,
      descuento: redondear(porcentaje),
      mecanico: mecanico.trim() || null,
      prometidoPara: prometido,
      partidas,
    };
    if (id != null) {
      await editarOrden(db, id, datos);
      return id;
    }
    return crearOrden(db, datos, usuario);
  }

  return {
    cargando, bloqueada, catalogo, vehiculo, elegirVehiculo,
    falla, setFalla, diagnostico, setDiagnostico, km, setKm, combustible, setCombustible,
    observaciones, setObservaciones, mecanico, setMecanico, prometido, setPrometido, descuento, setDescuento,
    partidas, agregarDelCatalogo, guardarPartida, quitarPartida, totales, porcentaje,
    errores, setErrores, guardar,
  };
}
