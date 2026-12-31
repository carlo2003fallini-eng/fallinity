import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import AppSplash from "./components/AppSplash";
import PWAController from "./components/PWAController";
import { ThemeProvider } from "./contexts/ThemeContext";
import DashboardLayout from "./components/DashboardLayout";
import { VisiteAzienda } from "./components/azienda/VisiteAzienda";
import Home from "./pages/Home";
import Azienda from "./pages/Azienda";
import Finanza from "./pages/Finanza";
import Campi from "./pages/Campi";
import Magazzino from "./pages/Magazzino";
import ImportaDaFatturaDemo from "./pages/magazzino/ImportaDaFatturaDemo";
import Officina from "./pages/Officina";
import OfficinaSection from "./pages/officina/OfficinaSection";
import Calendario from "./pages/Calendario";
import Report from "./pages/Report";
import AI from "./pages/AI";
import Stalla from "./pages/Stalla";
import StallaSection from "./pages/stalla/StallaSection";
import TuttiAnimali from "./pages/stalla/TuttiAnimali";
import GruppoDetail from "./pages/stalla/GruppoDetail";
import GruppiDemo from "./pages/stalla/GruppiDemo";
import ScenarioFuturo from "./pages/ScenarioFuturo";
import NuovoMovimento from "./pages/finanza/NuovoMovimento";
import NuovoMovimentoAutomatico from "./pages/finanza/NuovoMovimentoAutomatico";
import ArchivioFatture from "./pages/finanza/ArchivioFatture";
import DettaglioMovimento from "./pages/finanza/DettaglioMovimento";
import VisualizzaFattura from "./pages/finanza/VisualizzaFattura";
import Cashflow from "./pages/finanza/Cashflow";
import Proposte from "./pages/finanza/Proposte";
import BudgetPage from "./pages/finanza/Budget";
import InvestimentiPage from "./pages/finanza/Investimenti";
import ScenariPage from "./pages/finanza/Scenari";
import AnalisiPage from "./pages/finanza/Analisi";
import ReportFinanzaPage from "./pages/finanza/Report";
import IvaPage from "./pages/finanza/Iva";
import SelezionaAzienda from "./pages/SelezionaAzienda";
import NuovaAzienda from "./pages/NuovaAzienda";
import ImpostazioniFiscali from "./pages/ImpostazioniFiscali";
import ListaMovimenti from "./pages/finanza/ListaMovimenti";
import ImpostazioniFinanza from "./pages/finanza/Impostazioni";
import ImpostazioniCategorie from "./pages/finanza/ImpostazioniCategorie";
import ImpostazioniSoggetti from "./pages/finanza/ImpostazioniSoggetti";
import ImpostazioniCentriCosto from "./pages/finanza/ImpostazioniCentriCosto";
import ImpostazioniConti from "./pages/finanza/ImpostazioniConti";
import ImpostazioniMetodi from "./pages/finanza/ImpostazioniMetodi";
import RegolarizzaScadenzeStoriche from "./pages/finanza/RegolarizzaScadenzeStoriche";
import Account from "./pages/Account";
import ImpostazioniAccount from "./pages/ImpostazioniAccount";
import UtentiAccessi from "./pages/UtentiAccessi";
import SuperAdmin from "./pages/SuperAdmin";
import Invito from "./pages/Invito";
import Alimentazione from "./pages/alimentazione/Alimentazione";
import Razioni from "./pages/alimentazione/Razioni";
import Distribuzione from "./pages/alimentazione/Distribuzione";
import Alimenti from "./pages/alimentazione/Alimenti";
import Confronto from "./pages/alimentazione/Confronto";
import AnalisiAlimentazione from "./pages/alimentazione/Analisi";
import DatiStalla from "./pages/alimentazione/DatiStalla";

function Router() {
  return (
    <Switch>
      <Route path="/invito/:token" component={Invito} />
      <DashboardLayout>
        <VisiteAzienda />
        <Switch>
        <Route path="/" component={Home} />
        <Route path="/azienda" component={Azienda} />
        <Route path="/seleziona-azienda" component={SelezionaAzienda} />
        <Route path="/azienda/nuova" component={NuovaAzienda} />
        <Route path="/azienda/fiscale" component={ImpostazioniFiscali} />
        <Route path="/account" component={Account} />
        <Route path="/account/impostazioni" component={ImpostazioniAccount} />
        <Route path="/account/utenti" component={UtentiAccessi} />
        <Route path="/super-admin" component={SuperAdmin} />
        <Route path="/finanza">{() => <Finanza />}</Route>
        <Route path="/finanza/movimenti" component={ListaMovimenti} />
        <Route path="/finanza/nuovo" component={NuovoMovimento} />
        <Route path="/finanza/nuovo-automatico" component={NuovoMovimentoAutomatico} />
        <Route path="/finanza/fatture-acquisite" component={ArchivioFatture} />
        <Route path="/finanza/movimento/:documentoId/fattura" component={VisualizzaFattura} />
        <Route path="/finanza/movimento/:id" component={DettaglioMovimento} />
        <Route path="/finanza/cashflow" component={Cashflow} />
        <Route path="/finanza/proposte" component={Proposte} />
        <Route path="/finanza/budget" component={BudgetPage} />
        <Route path="/finanza/reintegrazione">{() => <Finanza initialTab="reintegrazione" />}</Route>
        <Route path="/finanza/investimenti" component={InvestimentiPage} />
        <Route path="/finanza/scenari" component={ScenariPage} />
        <Route path="/finanza/analisi" component={AnalisiPage} />
        <Route path="/finanza/report" component={ReportFinanzaPage} />
        <Route path="/finanza/iva" component={IvaPage} />
        <Route path="/finanza/impostazioni" component={ImpostazioniFinanza} />
        <Route path="/finanza/impostazioni/categorie" component={ImpostazioniCategorie} />
        <Route path="/finanza/impostazioni/soggetti" component={ImpostazioniSoggetti} />
        <Route path="/finanza/impostazioni/centri-costo" component={ImpostazioniCentriCosto} />
        <Route path="/finanza/impostazioni/conti" component={ImpostazioniConti} />
        <Route path="/finanza/impostazioni/metodi-pagamento" component={ImpostazioniMetodi} />
        <Route path="/finanza/impostazioni/regolarizza-storico" component={RegolarizzaScadenzeStoriche} />
        <Route path="/campi" component={Campi} />
        <Route path="/magazzino/importa-da-fattura" component={ImportaDaFatturaDemo} />
        <Route path="/magazzino" component={Magazzino} />
        <Route path="/officina/operatore">{() => <OfficinaSection section="operatore" />}</Route>
        <Route path="/officina/mezzi">{() => <OfficinaSection section="mezzi" />}</Route>
        <Route path="/officina/interventi">{() => <OfficinaSection section="interventi" />}</Route>
        <Route path="/officina/ricambi">{() => <OfficinaSection section="ricambi" />}</Route>
        <Route path="/officina" component={Officina} />
        <Route path="/calendario" component={Calendario} />
        <Route path="/report" component={Report} />
        <Route path="/ai" component={AI} />
        <Route path="/alimentazione/razioni" component={Razioni} />
        <Route path="/alimentazione/distribuzione" component={Distribuzione} />
        <Route path="/alimentazione/alimenti" component={Alimenti} />
        <Route path="/alimentazione/confronto" component={Confronto} />
        <Route path="/alimentazione/analisi" component={AnalisiAlimentazione} />
        <Route path="/alimentazione" component={Alimentazione} />
        <Route path="/stalla/alimentazione" component={Alimentazione} />
        <Route path="/stalla/dati-latte" component={DatiStalla} />
        <Route path="/stalla/animali" component={TuttiAnimali} />
        <Route path="/stalla/gruppi-demo">{() => <GruppiDemo onBack={() => window.history.back()} />}</Route>
        <Route path="/stalla/gruppi/:groupId">{({ groupId }) => <GruppoDetail groupId={groupId} onBack={() => window.history.back()} />}</Route>
        <Route path="/stalla/:sectionId">{({ sectionId }) => <StallaSection sectionId={sectionId} />}</Route>
        <Route path="/stalla" component={Stalla} />
        <Route path="/reintegrazione">{() => <Finanza initialTab="reintegrazione" />}</Route>
        <Route path="/scenario-futuro" component={ScenarioFuturo} />
        <Route path="/404" component={NotFound} />
          <Route component={NotFound} />
        </Switch>
      </DashboardLayout>
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <AppSplash />
          <PWAController />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
