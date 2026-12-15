import { Global, Module } from '@nestjs/common';
import { ArchivosService } from './archivos.service';
@Global()
@Module({ providers: [ArchivosService], exports: [ArchivosService] })
export class CloudinaryModule {
}
