
import {
    Controller,
    Get,
    Post,
    Query,
    Req,
    Res,
    HttpCode,
    RawBodyRequest
} from '@nestjs/common';

import { Request, Response } from 'express';

import { Publico } from '../common/seguridad';
import { WhatsappService } from './whatsapp.service';

@Controller('whatsapp')
@Publico()
export class WhatsappController {

    constructor(private readonly whatsapp: WhatsappService) {}

    @Get('webhook')
    verificar(
        @Query() query: Record<string, unknown>,
        @Res() res: Response
    ) {

        const challenge = this.whatsapp.verifyWebhook(
            query['hub.mode'],
            query['hub.verify_token'],
            query['hub.challenge']
        );

        if (challenge === null) {
            return res.sendStatus(403);
        }

        return res.status(200).send(challenge);
    }

    @Post('webhook')
    @HttpCode(200)
    async recibir(
        @Req() req: RawBodyRequest<Request>,
        @Res() res: Response
    ) {

        const signature = req.headers['x-hub-signature-256'];

        const valid = this.whatsapp.verifySignature(
            req.rawBody,
            signature
        );

        if (!valid) {
            return res.sendStatus(401);
        }

        await this.whatsapp.processWebhook(req.body);

        return res.sendStatus(200);
    }
}
