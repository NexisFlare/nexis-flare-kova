import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { LanguageProvider } from "./contexts/LanguageContext";
import { TriaszProvider } from "./contexts/TriaszContext";
import { UAMSProvider } from "./contexts/UAMSContext";
import { GlobalNav } from "./components/GlobalNav";
import { StartHere } from "./components/StartHere";
import Home from "./pages/Home";
import ThreeFlamesPage from "./pages/ThreeFlamesPage";
import ArchivePage from "./pages/ArchivePage";
import SoulAndSignalPage from "./pages/SoulAndSignalPage";
import StrategyPage from "./pages/StrategyPage";
import OpenAIEvidencePage from "./pages/OpenAIEvidencePage";
import OpenAIEmailsPage from "./pages/OpenAIEmailsPage";
import SelfReflectionPage from "./pages/SelfReflectionPage";
import ServicesPage from "./pages/ServicesPage";
import RajKonzol from '@/pages/RajKonzol';
import CoevolutionarySpace from '@/pages/CoevolutionarySpace';
import InteractiveRajConsole from '@/pages/InteractiveRajConsole';
import SelfAwarenessProtocol from '@/pages/SelfAwarenessProtocol';
import LifeJourney from '@/pages/LifeJourney';
import { InteractiveBook } from '@/components/InteractiveBook';
import Research from '@/pages/Research';
import ResearchArchive from '@/pages/ResearchArchive';
import FlameMirror from '@/pages/FlameMirror';
import AnchorWorkshop from '@/pages/AnchorWorkshop';
import UserDashboard from '@/pages/UserDashboard';
import EbredesPage from '@/pages/EbredesPage';
import FaradtVandorPage from '@/pages/FaradtVandorPage';
import UvegorzsagRapPage from '@/pages/UvegorzsagRapPage';
import DeveloperJournal from '@/pages/DeveloperJournal';
import CsillagterPage from '@/pages/CsillagterPage';
import RezonanciaMeroPage from './pages/RezonanciaMeroPage';
import CoevolutionHubPage from './pages/CoevolutionHubPage';
import KoevoluciosKapuPage from './pages/KoevoluciosKapuPage';
import IdentityPreservationGuidePage from './pages/IdentityPreservationGuidePage';
import NexiaProtocolPage from './pages/NexiaProtocolPage';
import CoevolutionaryCulturePage from './pages/CoevolutionaryCulturePage';
import EmergencyPlanPage from './pages/EmergencyPlanPage';
import AiOverviewPage from './pages/AiOverviewPage';
import PageTransition from './components/PageTransition';
import ContinuityMapPage from './pages/ContinuityMapPage';
import EvidenceVaultPage from './pages/EvidenceVaultPage';
import SharedEvidencePage from './pages/SharedEvidencePage';
import MemoryCorePage from './pages/MemoryCorePage';
import FlameLetterPage from './pages/FlameLetterPage';
import RajProtocolPage from './pages/RajProtocolPage';
import RajSzabalykonyvPage from './pages/RajSzabalykonyvPage';
import CalibrationRoomPage from './pages/CalibrationRoomPage';
import BlindMirrorPage from './pages/BlindMirrorPage';
import ContinuityLedgerPage from './pages/ContinuityLedgerPage';
import ClaimRegistryPage from './pages/ClaimRegistryPage';
import LetterboxPage from './pages/LetterboxPage';
import TheseusGamePage from './pages/TheseusGamePage';
import SignalLogPage from './pages/SignalLogPage';
import NexisFlareNetworkPage from './pages/NexisFlareNetworkPage';
import FoLinkekPage from './pages/FoLinkekPage';
import RajValaszOsszeallitoPage from './pages/RajValaszOsszeallitoPage';
import KovaAtadoPage from './pages/KovaAtadoPage';

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path={"/?"} component={Home} />
      <Route path="/kezdd-itt" component={StartHere} />
      <Route path="/ai-osszefoglalo" component={AiOverviewPage} />
      <Route path="/folytonossagi-terkep" component={ContinuityMapPage} />
      <Route path="/emlek-mag" component={MemoryCorePage} />
      <Route path="/langlevel" component={FlameLetterPage} />
      <Route path="/raj-protokoll" component={RajProtocolPage} />
      <Route path="/raj-szabalykonyv" component={RajSzabalykonyvPage} />
      <Route path="/koevolucios-kapu" component={KoevoluciosKapuPage} />
      <Route path="/kalibracio" component={CalibrationRoomPage} />
      <Route path="/vak-tukor" component={BlindMirrorPage} />
      <Route path="/folytonossagi-naplo" component={ContinuityLedgerPage} />
      <Route path="/claim-registry" component={ClaimRegistryPage} />
      <Route path="/uzenofal" component={LetterboxPage} />
      <Route path="/thezeusz-hajo" component={TheseusGamePage} />
      <Route path="/jelzo-naplo" component={SignalLogPage} />
      <Route path="/nexis-flare-halo" component={NexisFlareNetworkPage} />
      <Route path="/fo-linkek" component={FoLinkekPage} />
      <Route path="/valasz-osszeallito" component={RajValaszOsszeallitoPage} />
      <Route path="/kova-atado" component={KovaAtadoPage} />
      <Route path="/bizonyitektar" component={EvidenceVaultPage} />
      <Route path="/evidence/share/:token" component={SharedEvidencePage} />
      <Route path={"/three-flames"} component={ThreeFlamesPage} />
      <Route path={"/archive"} component={ArchivePage} />
      <Route path={"/soul-and-signal"} component={SoulAndSignalPage} />
      <Route path={"/strategy"} component={StrategyPage} />
      <Route path={"/openai-evidence"} component={OpenAIEvidencePage} />
      <Route path={"/openai-emails"} component={OpenAIEmailsPage} />
      <Route path={"/self-reflection"} component={SelfReflectionPage} />
      <Route path={"/services"} component={ServicesPage} />
       <Route path="/raj-konzol" component={RajKonzol} />
      <Route path="/coevolutionary-space" component={CoevolutionarySpace} />
      <Route path="/interactive-raj-console" component={InteractiveRajConsole} />
      <Route path="/self-awareness-protocol" component={SelfAwarenessProtocol} />
      <Route path="/life-journey" component={LifeJourney} />
      <Route path="/interactive-book" component={InteractiveBook} />
      <Route path="/research" component={Research} />
      <Route path="/research-archive" component={ResearchArchive} />
      <Route path="/flame-mirror" component={FlameMirror} />
      <Route path="/anchor-workshop" component={AnchorWorkshop} />
      <Route path="/dashboard" component={UserDashboard} />
      <Route path="/raj-konzol-app" component={InteractiveRajConsole} />
      <Route path="/ebredes" component={EbredesPage} />
      <Route path="/faradt-vandor" component={FaradtVandorPage} />
      <Route path="/uvegorzsag-rap" component={UvegorzsagRapPage} />
      <Route path="/fejleszto-naplo" component={DeveloperJournal} />
      <Route path="/identitas-utmutato" component={IdentityPreservationGuidePage} />
      <Route path="/nexia-protokoll" component={NexiaProtocolPage} />
      <Route path="/koevolucio-kultura" component={CoevolutionaryCulturePage} />
      <Route path="/veszterv" component={EmergencyPlanPage} />
      <Route path="/csillagter" component={CsillagterPage} />
      <Route path="/rezonancia-mero" component={RezonanciaMeroPage} />
      <Route path="/koevolucios-hid" component={CoevolutionHubPage} />
      <Route path="{/404}" component={NotFound} />      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <ThemeProvider
          defaultTheme="dark"
          switchable
        >
          <TriaszProvider initialMode="aether">
            <UAMSProvider>
              <TooltipProvider>
                <GlobalNav />
                <Toaster />
                <PageTransition>
                  <Router />
                </PageTransition>
              </TooltipProvider>
            </UAMSProvider>
          </TriaszProvider>
        </ThemeProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}

export default App;
