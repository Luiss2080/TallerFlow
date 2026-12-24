/**
 * Catálogo central de imágenes. Las pantallas piden las imágenes por nombre desde aquí, así un cambio
 * de archivo se hace en un solo lugar. Organización en assets/images/: marca/, cabeceras/, decor/,
 * ilustraciones/, bienvenida/, vacios/, categorias/ (rubros) y tipos/ (vehículo o equipo).
 */
import type { ImageSourcePropType } from 'react-native';

import type { Categoria, TipoVehiculo } from './categorias';

export const imagenes = {
  logo: require('../../assets/images/marca/icon.png'),
  marcaPdf: require('../../assets/images/marca/pdf-marca.png'),
  cabeceraLogin: require('../../assets/images/cabeceras/cabecera-login.png'),
  pieLogin: require('../../assets/images/cabeceras/pie-login.png'),
  cabeceraInicio: require('../../assets/images/cabeceras/cabecera-inicio.png'),
  curva: require('../../assets/images/decor/card-curve.png'),
  vacios: {
    ordenes: require('../../assets/images/vacios/vacio-ordenes.png'),
    clientes: require('../../assets/images/vacios/vacio-clientes.png'),
    vehiculos: require('../../assets/images/vacios/vacio-vehiculos.png'),
    catalogo: require('../../assets/images/vacios/vacio-catalogo.png'),
    busqueda: require('../../assets/images/vacios/vacio-busqueda.png'),
    pagos: require('../../assets/images/vacios/vacio-pagos.png'),
    fotos: require('../../assets/images/vacios/vacio-fotos.png'),
    proximos: require('../../assets/images/vacios/vacio-proximos.png'),
    historial: require('../../assets/images/vacios/vacio-historial.png'),
    usuarios: require('../../assets/images/vacios/vacio-usuarios.png'),
    reporte: require('../../assets/images/vacios/vacio-reporte.png'),
    avisos: require('../../assets/images/vacios/vacio-avisos.png'),
    favoritos: require('../../assets/images/vacios/vacio-favoritos.png'),
    ayuda: require('../../assets/images/vacios/vacio-ayuda.png'),
  },
  bienvenida: {
    recibe: require('../../assets/images/bienvenida/bienvenida-recibe.png'),
    repara: require('../../assets/images/bienvenida/bienvenida-repara.png'),
    entrega: require('../../assets/images/bienvenida/bienvenida-entrega.png'),
  },
  ilustraciones: {
    bienvenida: require('../../assets/images/ilustraciones/bienvenida-taller.png'),
    aprobacion: require('../../assets/images/ilustraciones/aprobacion.png'),
    aviso: require('../../assets/images/ilustraciones/aviso-cliente.png'),
    respaldo: require('../../assets/images/ilustraciones/respaldo.png'),
    pdf: require('../../assets/images/ilustraciones/pdf-comprobante.png'),
    fotos: require('../../assets/images/ilustraciones/fotos-ingreso.png'),
  },
} as const;

const CATEGORIAS: Record<Categoria, ImageSourcePropType> = {
  motor: require('../../assets/images/categorias/motor.png'),
  frenos: require('../../assets/images/categorias/frenos.png'),
  suspension: require('../../assets/images/categorias/suspension.png'),
  electrico: require('../../assets/images/categorias/electrico.png'),
  lubricantes: require('../../assets/images/categorias/lubricantes.png'),
  llantas: require('../../assets/images/categorias/llantas.png'),
  carroceria: require('../../assets/images/categorias/carroceria.png'),
  otros: require('../../assets/images/categorias/otros.png'),
};

export const imagenCategoria = (categoria: string): ImageSourcePropType => CATEGORIAS[categoria as Categoria] ?? CATEGORIAS.otros;

const TIPOS: Record<TipoVehiculo, ImageSourcePropType> = {
  auto: require('../../assets/images/tipos/auto.png'),
  camioneta: require('../../assets/images/tipos/camioneta.png'),
  moto: require('../../assets/images/tipos/moto.png'),
  equipo: require('../../assets/images/tipos/equipo.png'),
};

export const imagenTipo = (tipo: string): ImageSourcePropType => TIPOS[tipo as TipoVehiculo] ?? TIPOS.auto;

/** Proporciones (ancho ÷ alto) de las cabeceras. */
export const proporciones = { cabeceraLogin: 1536 / 977, cabeceraInicio: 1536 / 685, pieLogin: 1536 / 466 } as const;
