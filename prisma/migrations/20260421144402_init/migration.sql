-- CreateTable
CREATE TABLE "Usuario" (
    "id" SERIAL NOT NULL,
    "nombre" VARCHAR(255) NOT NULL,
    "ci" VARCHAR(20) NOT NULL,
    "password" TEXT NOT NULL,
    "rol" VARCHAR(20) NOT NULL DEFAULT 'CIUDADANO',
    "categoria" VARCHAR(50) NOT NULL,
    "direccion" TEXT NOT NULL,
    "distrito" INTEGER NOT NULL,

    CONSTRAINT "Usuario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Medidor" (
    "id" SERIAL NOT NULL,
    "numeroSerie" VARCHAR(100) NOT NULL,
    "usuarioId" INTEGER NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Medidor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Lectura" (
    "id" SERIAL NOT NULL,
    "medidorId" INTEGER NOT NULL,
    "valor" DECIMAL(10,2) NOT NULL,
    "fecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "latitud" DOUBLE PRECISION,
    "longitud" DOUBLE PRECISION,
    "fotoEvidencia" TEXT,
    
    CONSTRAINT "Lectura_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Factura" (
    "id" SERIAL NOT NULL,
    "usuarioId" INTEGER NOT NULL,
    "periodo" VARCHAR(10) NOT NULL,
    "montoTotal" DECIMAL(10,2) NOT NULL,
    "consumoM3" DECIMAL(10,2) NOT NULL,
    "fechaEmision" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fechaVencimiento" TIMESTAMP(3) NOT NULL,
    "estado" VARCHAR(20) NOT NULL DEFAULT 'PENDIENTE',

    CONSTRAINT "Factura_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Pago" (
    "id" SERIAL NOT NULL,
    "facturaId" INTEGER NOT NULL,
    "montoPagado" DECIMAL(10,2) NOT NULL,
    "fechaPago" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "metodo" VARCHAR(50) NOT NULL DEFAULT 'QR_SIMPLE',
    "qrReferencia" TEXT,
    "estado" VARCHAR(20) NOT NULL DEFAULT 'COMPLETADO',

    CONSTRAINT "Pago_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Corte" (
    "id" SERIAL NOT NULL,
    "usuarioId" INTEGER NOT NULL,
    "fechaCorte" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fotoEvidencia" TEXT NOT NULL,
    "latitud" DOUBLE PRECISION,
    "longitud" DOUBLE PRECISION,
    "estado" VARCHAR(20) NOT NULL DEFAULT 'ACTIVO',

    CONSTRAINT "Corte_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_ci_key" ON "Usuario"("ci");

-- CreateIndex
CREATE INDEX "Usuario_ci_idx" ON "Usuario"("ci");

-- CreateIndex
CREATE INDEX "Usuario_distrito_idx" ON "Usuario"("distrito");

-- CreateIndex
CREATE UNIQUE INDEX "Medidor_numeroSerie_key" ON "Medidor"("numeroSerie");

-- CreateIndex
CREATE INDEX "Factura_estado_idx" ON "Factura"("estado");

-- CreateIndex
CREATE INDEX "Factura_periodo_idx" ON "Factura"("periodo");

-- CreateIndex
CREATE UNIQUE INDEX "Pago_facturaId_key" ON "Pago"("facturaId");

-- CreateIndex
CREATE INDEX "Pago_fechaPago_idx" ON "Pago"("fechaPago");

-- CreateIndex
CREATE INDEX "Corte_estado_idx" ON "Corte"("estado");

-- AddForeignKey
ALTER TABLE "Medidor" ADD CONSTRAINT "Medidor_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Lectura" ADD CONSTRAINT "Lectura_medidorId_fkey" FOREIGN KEY ("medidorId") REFERENCES "Medidor"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Factura" ADD CONSTRAINT "Factura_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pago" ADD CONSTRAINT "Pago_facturaId_fkey" FOREIGN KEY ("facturaId") REFERENCES "Factura"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Corte" ADD CONSTRAINT "Corte_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- INSERTS

-- =========================
-- USUARIOS
-- =========================

INSERT INTO "Usuario" (nombre, ci, password, rol, categoria, direccion, distrito)
VALUES
-- ADMIN
('Jhon Mayta Flores', '13872593', 'admin123', 'ADMIN', 'ADMINISTRATIVO', 'Av. Hernando Siles #123', 1),

-- CIUDADANOS
('María Luisa Quispe Mamani', '7458392', 'user123', 'CIUDADANO', 'DOMESTICO', 'Zona Villa Armonía Calle 5', 2),
('Juan Pablo Choque Condori', '6892345', 'user123', 'CIUDADANO', 'DOMESTICO', 'Barrio Petrolero Av. 6 de Agosto', 3),
('Ana Gabriela Fernández Vargas', '8123456', 'user123', 'CIUDADANO', 'COMERCIAL', 'Centro Histórico Calle Junín #45', 1),
('Luis Fernando Rojas Pérez', '9234567', 'user123', 'CIUDADANO', 'DOMESTICO', 'Zona El Tejar Calle Final', 4),
('Rosa Elvira Mamani Flores', '5678123', 'user123', 'CIUDADANO', 'SOCIAL', 'Barrio Lajastambo Sector B', 5);


-- =========================
-- MEDIDORES (códigos tipo reales)
-- Formato usado: BO-SUCRE-XXXXXX
-- =========================

INSERT INTO "Medidor" (numeroSerie, usuarioId, activo)
VALUES
('BO-SCRE-00012345', 2, true),
('BO-SCRE-00012346', 3, true),
('BO-SCRE-00022347', 4, true),
('BO-SCRE-00032348', 5, true),
('BO-SCRE-00042349', 6, true);


-- =========================
-- LECTURAS (consumo progresivo lógico)
-- =========================

INSERT INTO "Lectura" (medidorId, valor, fecha, latitud, longitud, fotoEvidencia)
VALUES
(1, 120.50, '2026-01-01', -19.047, -65.259, 'foto1.jpg'),
(1, 135.80, '2026-02-01', -19.047, -65.259, 'foto2.jpg'),

(2, 98.20, '2026-01-01', -19.050, -65.255, 'foto3.jpg'),
(2, 110.00, '2026-02-01', -19.050, -65.255, 'foto4.jpg'),

(3, 200.00, '2026-01-01', -19.048, -65.260, 'foto5.jpg'),
(3, 240.50, '2026-02-01', -19.048, -65.260, 'foto6.jpg'),

(4, 75.00, '2026-01-01', -19.052, -65.262, 'foto7.jpg'),
(4, 90.30, '2026-02-01', -19.052, -65.262, 'foto8.jpg'),

(5, 60.00, '2026-01-01', -19.049, -65.258, 'foto9.jpg'),
(5, 72.40, '2026-02-01', -19.049, -65.258, 'foto10.jpg');


-- =========================
-- FACTURAS
-- =========================

INSERT INTO "Factura" (usuarioId, periodo, montoTotal, consumoM3, fechaVencimiento, estado)
VALUES
(2, '2026-01', 45.30, 15.30, '2026-02-15', 'PAGADO'),
(3, '2026-01', 38.50, 11.80, '2026-02-15', 'PAGADO'),
(4, '2026-01', 120.75, 40.50, '2026-02-15', 'PENDIENTE'),
(5, '2026-01', 35.20, 15.30, '2026-02-15', 'PAGADO'),
(6, '2026-01', 28.90, 12.40, '2026-02-15', 'PENDIENTE');


-- =========================
-- PAGOS
-- =========================

INSERT INTO "Pago" (facturaId, montoPagado, metodo, qrReferencia, estado)
VALUES
(1, 45.30, 'QR_SIMPLE', 'QR-BO-0001', 'COMPLETADO'),
(2, 38.50, 'QR_SIMPLE', 'QR-BO-0002', 'COMPLETADO'),
(4, 35.20, 'QR_SIMPLE', 'QR-BO-0004', 'COMPLETADO');


-- =========================
-- CORTES (solo a deudores)
-- =========================

INSERT INTO "Corte" (usuarioId, fotoEvidencia, latitud, longitud, estado)
VALUES
(4, 'corte1.jpg', -19.048, -65.260, 'ACTIVO'),
(6, 'corte2.jpg', -19.049, -65.258, 'ACTIVO');