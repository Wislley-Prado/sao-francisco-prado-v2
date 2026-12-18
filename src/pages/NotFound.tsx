import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Helmet>
        <title>Página não encontrada (404) | PradoAqui</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <Header />
      <main className="flex-1 flex items-center justify-center px-4 py-20">
        <div className="text-center max-w-md space-y-4">
          <h1 className="text-6xl font-extrabold text-rio-blue">404</h1>
          <h2 className="text-2xl font-bold text-foreground">
            Página não encontrada
          </h2>
          <p className="text-muted-foreground">
            O endereço que você tentou acessar não existe ou foi removido.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <Button asChild>
              <Link to="/">Voltar para a Página Inicial</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/pacotes">Ver Pacotes de Pesca</Link>
            </Button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default NotFound;
