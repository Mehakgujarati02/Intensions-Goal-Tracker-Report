import { useEffect, useRef } from "react";
import { ClerkProvider, SignIn, SignUp, Show, useClerk, useUser } from "@clerk/react";
import { publishableKeyFromHost } from "@clerk/react/internal";
import { shadcn } from "@clerk/themes";
import { Switch, Route, useLocation, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/layout";
import TodayPage from "@/pages/today";
import HistoryPage from "@/pages/history";
import ReportsPage from "@/pages/reports";
import LandingPage from "@/pages/landing";

const queryClient = new QueryClient();

const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);

const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;

const basePath = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

const clerkAppearance = {
  theme: shadcn,
  cssLayerName: "clerk",
  options: {
    logoPlacement: "inside" as const,
    logoLinkUrl: basePath || "/",
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
  },
  variables: {
    colorPrimary: "#C1603A",
    colorForeground: "#2D2620",
    colorMutedForeground: "#7A6E68",
    colorDanger: "#dc2626",
    colorBackground: "#FDF6EF",
    colorInput: "#F5ECE2",
    colorInputForeground: "#2D2620",
    colorNeutral: "#D4C8BE",
    fontFamily: "'DM Sans', sans-serif",
    borderRadius: "0.75rem",
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox: "bg-[#FDF6EF] rounded-2xl w-[440px] max-w-full overflow-hidden shadow-lg border border-[#E8DDD4]",
    card: "!shadow-none !border-0 !bg-transparent !rounded-none",
    footer: "!shadow-none !border-0 !bg-transparent !rounded-none",
    headerTitle: "font-serif text-[#2D2620]",
    headerSubtitle: "text-[#7A6E68]",
    socialButtonsBlockButtonText: "text-[#2D2620] font-medium",
    formFieldLabel: "text-[#2D2620] font-medium",
    footerActionLink: "text-[#C1603A] font-semibold hover:text-[#A04E2E]",
    footerActionText: "text-[#7A6E68]",
    dividerText: "text-[#7A6E68]",
    identityPreviewEditButton: "text-[#C1603A]",
    formFieldSuccessText: "text-green-600",
    alertText: "text-[#2D2620]",
    logoBox: "flex justify-center mb-2",
    logoImage: "h-12 w-12",
    socialButtonsBlockButton: "border-[#D4C8BE] bg-white hover:bg-[#F5ECE2] text-[#2D2620]",
    formButtonPrimary: "bg-[#C1603A] hover:bg-[#A04E2E] text-white font-semibold",
    formFieldInput: "bg-[#F5ECE2] border-[#D4C8BE] text-[#2D2620] focus:border-[#C1603A]",
    footerAction: "bg-transparent",
    dividerLine: "bg-[#D4C8BE]",
    alert: "bg-[#FFF0E8] border-[#E8DDD4]",
    otpCodeFieldInput: "border-[#D4C8BE] bg-[#F5ECE2] text-[#2D2620]",
    formFieldRow: "gap-3",
    main: "gap-5",
  },
};

function SignInPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-background px-4">
      <SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} />
    </div>
  );
}

function SignUpPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-background px-4">
      <SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} />
    </div>
  );
}

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const qc = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (prevUserIdRef.current !== undefined && prevUserIdRef.current !== userId) {
        qc.clear();
      }
      prevUserIdRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, qc]);

  return null;
}

function HomeRedirect() {
  return (
    <>
      <Show when="signed-in">
        <Redirect to="/today" />
      </Show>
      <Show when="signed-out">
        <LandingPage />
      </Show>
    </>
  );
}

function AppRoutes() {
  return (
    <Layout>
      <Switch>
        <Route path="/today" component={TodayPage} />
        <Route path="/history" component={HistoryPage} />
        <Route path="/reports" component={ReportsPage} />
        <Route>
          <Show when="signed-in">
            <Redirect to="/today" />
          </Show>
          <Show when="signed-out">
            <Redirect to="/" />
          </Show>
        </Route>
      </Switch>
    </Layout>
  );
}

function ClerkProviderWithRoutes() {
  const [, setLocation] = useLocation();

  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      localization={{
        signIn: {
          start: {
            title: "Welcome back",
            subtitle: "Sign in to your Intentions account",
          },
        },
        signUp: {
          start: {
            title: "Start your journey",
            subtitle: "Create your personal Intentions account",
          },
        },
      }}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <ClerkQueryClientCacheInvalidator />
        <TooltipProvider>
          <Switch>
            <Route path="/" component={HomeRedirect} />
            <Route path="/sign-in/*?" component={SignInPage} />
            <Route path="/sign-up/*?" component={SignUpPage} />
            <Route component={AppRoutes} />
          </Switch>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

function App() {
  return (
    <WouterRouter base={basePath}>
      <ClerkProviderWithRoutes />
    </WouterRouter>
  );
}

export default App;
