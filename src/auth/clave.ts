import { BadRequestException } from '@nestjs/common';
export function fortaleza(v: string): 'Débil' | 'Intermedio' | 'Fuerte' { if (typeof v !== 'string' || v.length < 8)
    return 'Débil'; const grupos = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter(r => r.test(v)).length; return v.length >= 12 && grupos >= 3 ? 'Fuerte' : grupos >= 2 ? 'Intermedio' : 'Débil'; }
export function validarClave(v: string) { if (typeof v !== 'string' || Buffer.byteLength(v, 'utf8') > 72 || fortaleza(v) === 'Débil')
    throw new BadRequestException('Contraseña mínima de 8 caracteres, con dos tipos de caracteres, máximo 72 bytes'); return v; }
