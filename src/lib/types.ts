export type Environment = "kubernetes" | "aws";

export type K8sScope = "cluster" | "namespace";

export type AwsAuth = "irsa" | "secret";

export interface FaultBase {
  id: string;
  name: string;
  environment: Environment;
  category: string;
  description: string;
  docUrl: string;
}

export interface K8sRule {
  apiGroups: string[];
  resources: string[];
  verbs: string[];
}

export interface KubernetesFault extends FaultBase {
  environment: "kubernetes";
  supportedScopes: K8sScope[];
  rules: K8sRule[];
  serviceAccount: string;
  namespace: string;
}

export interface AwsStatement {
  effect: "Allow";
  actions: string[];
  resource: string | string[];
}

export interface AwsFault extends FaultBase {
  environment: "aws";
  statements: AwsStatement[];
  supportedAuth: AwsAuth[];
}

export type Fault = KubernetesFault | AwsFault;
