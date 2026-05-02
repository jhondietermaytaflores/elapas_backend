import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Prefijo global: Todas tus rutas empezarán con /api/v1/...
  app.setGlobalPrefix('api/v1');

  // =========================================================
  // CONFIGURACIÓN DE CORS ACTUALIZADA
  // =========================================================
  app.enableCors({
    origin: '*', 
    // Añadimos OPTIONS a los métodos permitidos
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
    // CRITICAL: Permitir explícitamente Authorization para tus JWT
    allowedHeaders: 'Content-Type, Accept, Authorization',
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // =========================================================
  // CONFIGURACIÓN DE SWAGGER
  // =========================================================
  const config = new DocumentBuilder()
    .setTitle('API ELAPAS Sucre - Práctica 2')
    .setDescription('Sistema de Gestión de Recaudaciones y Cortes. Módulos A, B, C y D.')
    .setVersion('1.0')
    .addBearerAuth(
      { 
        type: 'http', 
        scheme: 'bearer', 
        bearerFormat: 'JWT',
        description: 'Ingresa tu token JWT para acceder a rutas protegidas',
      },
      'access-token',
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  // Nota: Swagger se sirve en /api/docs (fuera del prefijo api/v1)
  SwaggerModule.setup('api/docs', app, document);

  // =========================================================
  // ESCUCHA DEL SERVIDOR
  // =========================================================
  const port = process.env.PORT || 3000;
  // '0.0.0.0' es vital para que Render pueda exponer el servicio correctamente
  await app.listen(port, '0.0.0.0');
  
  console.log(`🚀 API Backend corriendo en: http://localhost:${port}/api/v1`);
  console.log(`📚 Documentación Swagger en: http://localhost:${port}/api/docs`);
}
bootstrap();