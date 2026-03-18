import { ClientSecretCredential } from "@azure/identity";
import { Client } from "@microsoft/microsoft-graph-client";
import {
  TokenCredentialAuthenticationProvider,
  type TokenCredentialAuthenticationProviderOptions,
} from "@microsoft/microsoft-graph-client/authProviders/azureTokenCredentials";

let graphClient: Client | null = null;

function getEnvVar(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export function getGraphClient(): Client {
  if (graphClient) return graphClient;

  const tenantId = getEnvVar("AZURE_TENANT_ID");
  const clientId = getEnvVar("AZURE_CLIENT_ID");
  const clientSecret = getEnvVar("AZURE_CLIENT_SECRET");

  const credential = new ClientSecretCredential(tenantId, clientId, clientSecret);

  const authProviderOptions: TokenCredentialAuthenticationProviderOptions = {
    scopes: ["https://graph.microsoft.com/.default"],
  };

  const authProvider = new TokenCredentialAuthenticationProvider(credential, authProviderOptions);

  graphClient = Client.initWithMiddleware({
    authProvider,
  });

  return graphClient;
}

