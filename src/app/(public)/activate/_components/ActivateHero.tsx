import Image from "next/image";

export function ActivateHero() {
  return (
    <div className="flex flex-col items-center mb-8">
      <div className="mb-6 h-12 w-32 relative">
        <Image
          src="/images/logo.png"
          alt="Vyma Logo"
          fill
          className="object-contain"
          priority
          sizes="(max-width: 768px) 100vw, 128px"
        />
      </div>
      <h1 className="text-2xl font-bold tracking-tight text-center">Activa tu cuenta</h1>
      <p className="text-sm text-muted-foreground text-center mt-2">
        Ingresa tu nueva contraseña para habilitar tu acceso al sistema.
      </p>
    </div>
  );
}
