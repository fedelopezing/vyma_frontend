import Image from "next/image";

export function LoginHero() {
  return (
    <div className="mb-16 px-8">
      <Image
        className="mb-14"
        src="/images/svgs/logo-alt.svg"
        alt="Vyma logo"
        width={150}
        height={64}
        priority
      />
      <h2 className="font-bold text-4xl mb-4">¡Hola!</h2>
      <p className="text-sm font-bold">Organiza tu tiempo con armonía.</p>
      <p className="text-sm">
        Vyma es la solución ideal para gestionar reservas de manera fácil y
        eficiente, conectando negocios y clientes con fluidez.
      </p>
    </div>
  );
}
