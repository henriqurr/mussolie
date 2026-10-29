import { SparkleDivider } from "@/components/brand/sparkle";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export default function NotFound() {
  return (
    <Container className="flex min-h-[60vh] flex-col items-center justify-center gap-6 py-20 text-center">
      <h1 className="heading-display text-2xl">Página não encontrada</h1>
      <SparkleDivider />
      <p className="max-w-md text-sm text-fg-muted">
        O endereço pode ter mudado ou a peça saiu do catálogo. Volte para a página inicial ou fale
        com um consultor.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <ButtonLink href="/" variant="dark">
          Ir para o início
        </ButtonLink>
        <ButtonLink href="/concierge" variant="outline">
          Falar com um consultor
        </ButtonLink>
      </div>
    </Container>
  );
}
