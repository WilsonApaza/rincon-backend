import { BadRequestException } from '@nestjs/common';
export function text(v: unknown, n: string, max = 254): string { if (typeof v !== 'string' || !v.trim() || v.trim().length > max)
    throw new BadRequestException(`${n} es obligatorio (máximo ${max})`); return v.trim(); }
export function optional(v: unknown, n: string, max = 254): string | null { return v === undefined || v === null || v === '' ? null : text(v, n, max); }
export function integer(v: unknown, n: string, min = 0, max = 1000000): number { if (typeof v !== 'number' || !Number.isSafeInteger(v) || v < min || v > max)
    throw new BadRequestException(`${n} inválido`); return v; }
export function email(v: unknown): string { const s = text(v, 'Correo').toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s))
    throw new BadRequestException('Correo inválido'); return s; }
export function uuid(v: unknown): string { const s = text(v, 'Identificador'); if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s))
    throw new BadRequestException('Identificador inválido'); return s; }
export function money(v: unknown): number { if (typeof v !== 'number' || !Number.isFinite(v) || v < 0 || v > 1000000 || Math.abs(v * 100 - Math.round(v * 100)) > 0.000001)
    throw new BadRequestException('Precio inválido: máximo dos decimales'); return Math.round(v * 100); }
export function obj(v: unknown): Record<string, any> { if (!v || typeof v !== 'object' || Array.isArray(v))
    throw new BadRequestException('Objeto requerido'); return v as Record<string, any>; }
