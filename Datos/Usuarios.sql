-- Ejecuta esto una vez en SQL Server (SSMS) sobre tu base de datos de COINOVA
CREATE TABLE Usuarios (
    Id          INT IDENTITY(1,1) PRIMARY KEY,
    Usuario     NVARCHAR(50)  NOT NULL UNIQUE,
    Nombre      NVARCHAR(100) NOT NULL,
    Clave_Hash  NVARCHAR(255) NOT NULL,
    Rol         NVARCHAR(20)  NOT NULL
                CHECK (Rol IN ('administrador', 'tecnico')),
    Activo      BIT           NOT NULL DEFAULT 1,
    Creado      DATETIME      NOT NULL DEFAULT GETDATE()
);