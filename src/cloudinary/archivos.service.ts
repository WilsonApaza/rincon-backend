import { Injectable, BadRequestException, ServiceUnavailableException } from '@nestjs/common';
import { v2 as cloudinary } from 'cloudinary';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { required } from '../config/entorno';
@Injectable()
export class ArchivosService {
    private tipo(f: Express.Multer.File, pdf = false) { if (!f?.buffer || f.size > 5 * 1024 * 1024)
        throw new BadRequestException('Archivo requerido, máximo 5 MB'); const b = f.buffer; if (b.length > 8 && b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])))
        return 'png'; if (b.length > 3 && b[0] === 255 && b[1] === 216 && b[2] === 255)
        return 'jpg'; if (pdf && b.subarray(0, 5).toString() === '%PDF-')
        return 'pdf'; throw new BadRequestException('Formato no admitido'); }
    async imagen(f: Express.Multer.File) { const ext = this.tipo(f); const id = randomUUID(); if (process.env.IMAGE_MODE === 'cloudinary') {
        cloudinary.config({ cloud_name: required('CLOUDINARY_CLOUD_NAME'), api_key: required('CLOUDINARY_API_KEY'), api_secret: required('CLOUDINARY_API_SECRET') });
        return new Promise<string>((resolve, reject) => { const stream = cloudinary.uploader.upload_stream({ folder: process.env.CLOUDINARY_FOLDER || 'rincon', public_id: id, resource_type: 'image', overwrite: false, timeout: 15000 }, (e, r) => { if (e || !r)
            reject(new ServiceUnavailableException('Cloudinary no disponible'));
        else
            resolve(r.secure_url); }); stream.end(f.buffer); });
    } const name = id + '.' + ext; await mkdir('uploads/productos', { recursive: true }); await writeFile(join('uploads/productos', name), f.buffer, { flag: 'wx' }); return '/uploads/productos/' + name; }
    async comprobante(f: Express.Multer.File) { const ext = this.tipo(f, true); const name = randomUUID() + '.' + ext; await mkdir('storage/privado/comprobantes', { recursive: true }); await writeFile(join('storage/privado/comprobantes', name), f.buffer, { flag: 'wx' }); return name; }
}
