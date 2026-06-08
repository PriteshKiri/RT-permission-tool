import type {
  AwsFault,
  AwsStatement,
  K8sScope,
  KubernetesFault,
} from "@/lib/types";

const yamlScalar = (v: string): string => {
  if (v === "") return '""';
  if (/^[a-zA-Z0-9._/\-:]+$/.test(v)) return v;
  return JSON.stringify(v);
};

const yamlInlineArray = (items: string[]): string => {
  return `[${items.map(yamlScalar).join(", ")}]`;
};

export function k8sRoleName(faultId: string, scope: K8sScope): string {
  const suffix = scope === "cluster" ? "clusterrole" : "role";
  return `chaos-${faultId}-${suffix}`;
}

export function k8sBindingName(faultId: string, scope: K8sScope): string {
  const suffix = scope === "cluster" ? "clusterrolebinding" : "rolebinding";
  return `chaos-${faultId}-${suffix}`;
}

export function generateK8sRoleYaml(
  fault: KubernetesFault,
  scope: K8sScope,
): string {
  const kind = scope === "cluster" ? "ClusterRole" : "Role";
  const name = k8sRoleName(fault.id, scope);
  const lines: string[] = [];
  lines.push("apiVersion: rbac.authorization.k8s.io/v1");
  lines.push(`kind: ${kind}`);
  lines.push("metadata:");
  lines.push(`  name: ${name}`);
  if (scope === "namespace") {
    lines.push(`  namespace: ${yamlScalar(fault.namespace)}`);
  }
  lines.push("rules:");
  for (const rule of fault.rules) {
    lines.push(`  - apiGroups: ${yamlInlineArray(rule.apiGroups)}`);
    lines.push(`    resources: ${yamlInlineArray(rule.resources)}`);
    lines.push(`    verbs: ${yamlInlineArray(rule.verbs)}`);
  }
  return lines.join("\n") + "\n";
}

export function generateK8sBindingYaml(
  fault: KubernetesFault,
  scope: K8sScope,
): string {
  const kind = scope === "cluster" ? "ClusterRoleBinding" : "RoleBinding";
  const roleKind = scope === "cluster" ? "ClusterRole" : "Role";
  const name = k8sBindingName(fault.id, scope);
  const lines: string[] = [];
  lines.push("apiVersion: rbac.authorization.k8s.io/v1");
  lines.push(`kind: ${kind}`);
  lines.push("metadata:");
  lines.push(`  name: ${name}`);
  if (scope === "namespace") {
    lines.push(`  namespace: ${yamlScalar(fault.namespace)}`);
  }
  lines.push("subjects:");
  lines.push("  - kind: ServiceAccount");
  lines.push(`    name: ${yamlScalar(fault.serviceAccount)}`);
  lines.push(`    namespace: ${yamlScalar(fault.namespace)}`);
  lines.push("roleRef:");
  lines.push("  apiGroup: rbac.authorization.k8s.io");
  lines.push(`  kind: ${roleKind}`);
  lines.push(`  name: ${k8sRoleName(fault.id, scope)}`);
  return lines.join("\n") + "\n";
}

export function generateK8sApplyCommand(
  fault: KubernetesFault,
  scope: K8sScope,
): string {
  const filename = `${fault.id}-${scope === "cluster" ? "clusterrole" : "role"}.yaml`;
  if (scope === "namespace") {
    return `kubectl apply -f ${filename} -n ${fault.namespace}`;
  }
  return `kubectl apply -f ${filename}`;
}

export function generateAwsPolicyJson(fault: AwsFault): string {
  const policy = {
    Version: "2012-10-17",
    Statement: fault.statements.map((s: AwsStatement) => ({
      Effect: s.effect,
      Action: s.actions,
      Resource: s.resource,
    })),
  };
  return JSON.stringify(policy, null, 2) + "\n";
}

export function generateIrsaAnnotateCommand(namespace = "hce"): string {
  return `kubectl annotate serviceaccount litmus-admin \\
  eks.amazonaws.com/role-arn=arn:aws:iam::<ACCOUNT_ID>:role/<IAM_ROLE_NAME> \\
  -n ${namespace} \\
  --overwrite`;
}

export function generateIrsaTrustPolicy(): string {
  const trust = {
    Version: "2012-10-17",
    Statement: [
      {
        Effect: "Allow",
        Principal: {
          Federated:
            "arn:aws:iam::<ACCOUNT_ID>:oidc-provider/<OIDC_PROVIDER_URL>",
        },
        Action: "sts:AssumeRoleWithWebIdentity",
        Condition: {
          StringEquals: {
            "<OIDC_PROVIDER_URL>:sub":
              "system:serviceaccount:<NAMESPACE>:litmus-admin",
            "<OIDC_PROVIDER_URL>:aud": "sts.amazonaws.com",
          },
        },
      },
    ],
  };
  return JSON.stringify(trust, null, 2) + "\n";
}

export function generateSecretCommand(namespace = "hce"): string {
  return `kubectl create secret generic cloud-secret \\
  --from-file=cloud_config.yml=<PATH_TO_AWS_CREDENTIALS_FILE> \\
  -n ${namespace}`;
}

export function generateAwsCredentialsFile(): string {
  return `[default]
aws_access_key_id = <AWS_ACCESS_KEY_ID>
aws_secret_access_key = <AWS_SECRET_ACCESS_KEY>
`;
}
