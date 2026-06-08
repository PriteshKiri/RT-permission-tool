import type { Fault } from "@/lib/types";

const DEFAULT_SA = "litmus-admin";
const DEFAULT_NS = "hce";

export const faults: Fault[] = [
  {
    id: "pod-delete",
    name: "Pod Delete",
    environment: "kubernetes",
    category: "Pod",
    description:
      "Deletes one or more pods of the target workload through the Kubernetes API, with optional graceful termination.",
    docUrl:
      "https://developer.harness.io/docs/chaos-engineering/faults/chaos-faults/kubernetes/pod/pod-delete",
    supportedScopes: ["cluster", "namespace"],
    serviceAccount: DEFAULT_SA,
    namespace: DEFAULT_NS,
    rules: [
      {
        apiGroups: [""],
        resources: ["pods"],
        verbs: [
          "get",
          "list",
          "create",
          "delete",
          "deletecollection",
          "patch",
          "update",
        ],
      },
      {
        apiGroups: [""],
        resources: ["pods/log"],
        verbs: ["get", "list", "watch"],
      },
      {
        apiGroups: [""],
        resources: ["events"],
        verbs: ["get", "list", "create", "patch", "update"],
      },
      {
        apiGroups: [""],
        resources: ["configmaps"],
        verbs: ["get", "list"],
      },
      {
        apiGroups: ["apps"],
        resources: ["deployments", "statefulsets", "replicasets", "daemonsets"],
        verbs: ["get", "list"],
      },
      {
        apiGroups: [""],
        resources: ["replicationcontrollers"],
        verbs: ["get", "list"],
      },
      {
        apiGroups: ["apps.openshift.io"],
        resources: ["deploymentconfigs"],
        verbs: ["get", "list"],
      },
      {
        apiGroups: ["argoproj.io"],
        resources: ["rollouts"],
        verbs: ["get", "list"],
      },
      {
        apiGroups: ["batch"],
        resources: ["jobs"],
        verbs: ["get", "list", "create", "delete", "deletecollection"],
      },
      {
        apiGroups: ["litmuschaos.io"],
        resources: ["chaosengines", "chaosexperiments", "chaosresults"],
        verbs: ["get", "list", "create", "patch", "update", "delete"],
      },
    ],
  },
  {
    id: "pod-network-loss",
    name: "Pod Network Loss",
    environment: "kubernetes",
    category: "Pod",
    description:
      "Drops a configurable percentage of packets on the network path serving a target pod for a configurable duration.",
    docUrl:
      "https://developer.harness.io/docs/chaos-engineering/faults/chaos-faults/kubernetes/pod/pod-network-loss",
    supportedScopes: ["cluster", "namespace"],
    serviceAccount: DEFAULT_SA,
    namespace: DEFAULT_NS,
    rules: [
      {
        apiGroups: [""],
        resources: ["pods"],
        verbs: [
          "get",
          "list",
          "create",
          "delete",
          "deletecollection",
          "patch",
          "update",
        ],
      },
      {
        apiGroups: [""],
        resources: ["pods/log"],
        verbs: ["get", "list", "watch"],
      },
      {
        apiGroups: ["apps"],
        resources: ["deployments", "statefulsets", "replicasets", "daemonsets"],
        verbs: ["get", "list"],
      },
      {
        apiGroups: [""],
        resources: ["events"],
        verbs: ["get", "list", "create", "patch", "update"],
      },
      {
        apiGroups: ["batch"],
        resources: ["jobs"],
        verbs: ["get", "list", "create", "delete", "deletecollection"],
      },
    ],
  },
  {
    id: "pod-cpu-hog",
    name: "Pod CPU Hog",
    environment: "kubernetes",
    category: "Pod",
    description:
      "Drives sustained CPU pressure inside a target container for a configurable duration, bounded by container CPU limits.",
    docUrl:
      "https://developer.harness.io/docs/chaos-engineering/faults/chaos-faults/kubernetes/pod/pod-cpu-hog",
    supportedScopes: ["cluster", "namespace"],
    serviceAccount: DEFAULT_SA,
    namespace: DEFAULT_NS,
    rules: [
      {
        apiGroups: [""],
        resources: ["pods"],
        verbs: [
          "get",
          "list",
          "create",
          "delete",
          "deletecollection",
          "patch",
          "update",
        ],
      },
      {
        apiGroups: [""],
        resources: ["pods/log"],
        verbs: ["get", "list", "watch"],
      },
      {
        apiGroups: ["apps"],
        resources: ["deployments", "statefulsets", "replicasets", "daemonsets"],
        verbs: ["get", "list"],
      },
      {
        apiGroups: [""],
        resources: ["events"],
        verbs: ["get", "list", "create", "patch", "update"],
      },
      {
        apiGroups: ["batch"],
        resources: ["jobs"],
        verbs: ["get", "list", "create", "delete", "deletecollection"],
      },
    ],
  },
  {
    id: "container-kill",
    name: "Container Kill",
    environment: "kubernetes",
    category: "Pod",
    description:
      "Sends a configurable POSIX signal to a target container so the kubelet restarts it in place while the pod stays scheduled.",
    docUrl:
      "https://developer.harness.io/docs/chaos-engineering/faults/chaos-faults/kubernetes/pod/container-kill",
    supportedScopes: ["cluster", "namespace"],
    serviceAccount: DEFAULT_SA,
    namespace: DEFAULT_NS,
    rules: [
      {
        apiGroups: [""],
        resources: ["pods"],
        verbs: [
          "get",
          "list",
          "create",
          "delete",
          "deletecollection",
          "patch",
          "update",
        ],
      },
      {
        apiGroups: [""],
        resources: ["pods/log"],
        verbs: ["get", "list", "watch"],
      },
      {
        apiGroups: [""],
        resources: ["events"],
        verbs: ["get", "list", "create", "patch", "update"],
      },
      {
        apiGroups: [""],
        resources: ["configmaps"],
        verbs: ["get", "list"],
      },
      {
        apiGroups: ["apps"],
        resources: ["deployments", "statefulsets", "replicasets", "daemonsets"],
        verbs: ["get", "list"],
      },
      {
        apiGroups: [""],
        resources: ["replicationcontrollers"],
        verbs: ["get", "list"],
      },
      {
        apiGroups: ["apps.openshift.io"],
        resources: ["deploymentconfigs"],
        verbs: ["get", "list"],
      },
      {
        apiGroups: ["argoproj.io"],
        resources: ["rollouts"],
        verbs: ["get", "list"],
      },
      {
        apiGroups: ["batch"],
        resources: ["jobs"],
        verbs: ["get", "list", "create", "delete", "deletecollection"],
      },
      {
        apiGroups: ["litmuschaos.io"],
        resources: ["chaosengines", "chaosexperiments", "chaosresults"],
        verbs: ["get", "list", "create", "patch", "update", "delete"],
      },
    ],
  },
  {
    id: "node-drain",
    name: "Node Drain",
    environment: "kubernetes",
    category: "Node",
    description:
      "Cordons the target node and evicts every eligible pod through the Kubernetes Eviction API, then uncordons the node at the end of the fault.",
    docUrl:
      "https://developer.harness.io/docs/chaos-engineering/faults/chaos-faults/kubernetes/node/node-drain",
    supportedScopes: ["cluster"],
    serviceAccount: DEFAULT_SA,
    namespace: DEFAULT_NS,
    rules: [
      {
        apiGroups: [""],
        resources: ["nodes"],
        verbs: ["get", "list", "patch", "update"],
      },
      {
        apiGroups: [""],
        resources: ["pods"],
        verbs: ["get", "list", "delete", "deletecollection"],
      },
      {
        apiGroups: ["policy"],
        resources: ["pods/eviction"],
        verbs: ["create"],
      },
      {
        apiGroups: [""],
        resources: ["pods/log"],
        verbs: ["get", "list", "watch"],
      },
      {
        apiGroups: [""],
        resources: ["events"],
        verbs: ["get", "list", "create", "patch", "update"],
      },
      {
        apiGroups: ["batch"],
        resources: ["jobs"],
        verbs: ["get", "list", "create", "delete", "deletecollection"],
      },
    ],
  },
  {
    id: "ec2-stop-by-id",
    name: "EC2 Stop by ID",
    environment: "aws",
    category: "EC2",
    description:
      "Stops one or more EC2 instances identified by their instance IDs for a configurable duration, then starts them again.",
    docUrl:
      "https://developer.harness.io/docs/chaos-engineering/faults/chaos-faults/aws/ec2-stop-by-id",
    supportedAuth: ["irsa", "secret"],
    statements: [
      {
        effect: "Allow",
        actions: [
          "ec2:StartInstances",
          "ec2:StopInstances",
          "ec2:DescribeInstances",
          "ec2:DescribeInstanceStatus",
        ],
        resource: "*",
      },
      {
        effect: "Allow",
        actions: ["autoscaling:DescribeAutoScalingInstances"],
        resource: "*",
      },
    ],
  },
  {
    id: "ec2-stop-by-tag",
    name: "EC2 Stop by Tag",
    environment: "aws",
    category: "EC2",
    description:
      "Resolves EC2 instances by tag, stops a configurable percentage of them for a configurable duration, then starts them again.",
    docUrl:
      "https://developer.harness.io/docs/chaos-engineering/faults/chaos-faults/aws/ec2-stop-by-tag",
    supportedAuth: ["irsa", "secret"],
    statements: [
      {
        effect: "Allow",
        actions: [
          "ec2:StartInstances",
          "ec2:StopInstances",
          "ec2:DescribeInstances",
          "ec2:DescribeInstanceStatus",
        ],
        resource: "*",
      },
      {
        effect: "Allow",
        actions: ["autoscaling:DescribeAutoScalingInstances"],
        resource: "*",
      },
    ],
  },
  {
    id: "ebs-loss-by-id",
    name: "EBS Loss by ID",
    environment: "aws",
    category: "EBS",
    description:
      "Detaches an EBS volume by its volume ID for a configurable duration, then reattaches it to its original instance and device.",
    docUrl:
      "https://developer.harness.io/docs/chaos-engineering/faults/chaos-faults/aws/ebs-loss-by-id",
    supportedAuth: ["irsa", "secret"],
    statements: [
      {
        effect: "Allow",
        actions: [
          "ec2:DescribeVolumes",
          "ec2:DescribeInstances",
          "ec2:AttachVolume",
          "ec2:DetachVolume",
        ],
        resource: "*",
      },
    ],
  },
  {
    id: "ecs-agent-stop",
    name: "ECS Agent Stop",
    environment: "aws",
    category: "ECS",
    description:
      "Stops the ECS agent container on a target ECS cluster for a specific duration using AWS Systems Manager Run Command.",
    docUrl:
      "https://developer.harness.io/docs/chaos-engineering/faults/chaos-faults/aws/ecs-agent-stop",
    supportedAuth: ["irsa", "secret"],
    statements: [
      {
        effect: "Allow",
        actions: [
          "ecs:UpdateContainerInstancesState",
          "ecs:RegisterContainerInstance",
          "ecs:ListContainerInstances",
          "ecs:DeregisterContainerInstance",
          "ecs:DescribeContainerInstances",
          "ecs:ListTasks",
          "ecs:DescribeClusters",
        ],
        resource: "*",
      },
      {
        effect: "Allow",
        actions: [
          "ssm:GetDocument",
          "ssm:DescribeDocument",
          "ssm:GetParameter",
          "ssm:GetParameters",
          "ssm:SendCommand",
          "ssm:CancelCommand",
          "ssm:CreateDocument",
          "ssm:DeleteDocument",
          "ssm:GetCommandInvocation",
          "ssm:UpdateInstanceInformation",
          "ssm:DescribeInstanceInformation",
        ],
        resource: "*",
      },
      {
        effect: "Allow",
        actions: [
          "ec2messages:AcknowledgeMessage",
          "ec2messages:DeleteMessage",
          "ec2messages:FailMessage",
          "ec2messages:GetEndpoint",
          "ec2messages:GetMessages",
          "ec2messages:SendReply",
        ],
        resource: "*",
      },
      {
        effect: "Allow",
        actions: ["ec2:DescribeInstances"],
        resource: "*",
      },
    ],
  },
  {
    id: "all-aws-faults",
    name: "All AWS Faults (Superset)",
    environment: "aws",
    category: "Superset",
    description:
      "Single superset IAM policy covering every AWS fault supported by Harness Chaos Engineering. Use this when you want one policy to govern all AWS experiments.",
    docUrl:
      "https://developer.harness.io/docs/chaos-engineering/faults/chaos-faults/aws/security-configurations/policy-for-all-aws-faults",
    supportedAuth: ["irsa", "secret"],
    statements: [
      {
        effect: "Allow",
        actions: [
          "ec2:StartInstances",
          "ec2:StopInstances",
          "ec2:AttachVolume",
          "ec2:DetachVolume",
          "ec2:DescribeVolumes",
          "ec2:DescribeSubnets",
          "ec2:DescribeInstanceStatus",
          "ec2:DescribeInstances",
          "ec2:DescribeVpcs",
          "ec2:DescribeRouteTables",
          "ec2:DescribeNetworkAcls",
          "ec2:DescribeNetworkInterfaces",
          "ec2:DescribeAvailabilityZones",
          "ec2:CreateNetworkAcl",
          "ec2:CreateNetworkAclEntry",
          "ec2:ReplaceNetworkAclAssociation",
          "ec2:DeleteNetworkAcl",
          "ec2:ModifyNetworkAclEntry",
          "ec2:DeleteRoute",
          "ec2:CreateRoute",
          "ec2messages:AcknowledgeMessage",
          "ec2messages:DeleteMessage",
          "ec2messages:FailMessage",
          "ec2messages:GetEndpoint",
          "ec2messages:GetMessages",
          "ec2messages:SendReply",
        ],
        resource: "*",
      },
      {
        effect: "Allow",
        actions: [
          "ec2:AuthorizeSecurityGroupEgress",
          "ec2:RevokeSecurityGroupEgress",
          "ec2:AuthorizeSecurityGroupIngress",
          "ec2:RevokeSecurityGroupIngress",
          "ec2:DescribeSecurityGroups",
        ],
        resource: "*",
      },
      {
        effect: "Allow",
        actions: ["autoscaling:DescribeAutoScalingInstances"],
        resource: "*",
      },
      {
        effect: "Allow",
        actions: [
          "ssm:GetDocument",
          "ssm:DescribeDocument",
          "ssm:GetParameter",
          "ssm:GetParameters",
          "ssm:SendCommand",
          "ssm:CancelCommand",
          "ssm:CreateDocument",
          "ssm:DeleteDocument",
          "ssm:GetCommandInvocation",
          "ssm:UpdateInstanceInformation",
          "ssm:DescribeInstanceInformation",
        ],
        resource: "*",
      },
      {
        effect: "Allow",
        actions: [
          "ecs:UpdateContainerInstancesState",
          "ecs:RegisterContainerInstance",
          "ecs:ListContainerInstances",
          "ecs:DeregisterContainerInstance",
          "ecs:DescribeContainerInstances",
          "ecs:ListTasks",
          "ecs:DescribeClusters",
          "ecs:ListServices",
          "ecs:StopTask",
          "ecs:DescribeServices",
          "ecs:DescribeTaskDefinition",
          "ecs:RegisterTaskDefinition",
          "ecs:DeregisterTaskDefinition",
          "ecs:UpdateService",
          "ecs:DescribeTasks",
        ],
        resource: "*",
      },
      {
        effect: "Allow",
        actions: [
          "elasticloadbalancing:DetachLoadBalancerFromSubnets",
          "elasticloadbalancing:AttachLoadBalancerToSubnets",
          "elasticloadbalancing:DescribeLoadBalancers",
        ],
        resource: "*",
      },
      {
        effect: "Allow",
        actions: [
          "lambda:ListEventSourceMappings",
          "lambda:DeleteEventSourceMapping",
          "lambda:UpdateEventSourceMapping",
          "lambda:CreateEventSourceMapping",
          "lambda:UpdateFunctionConfiguration",
          "lambda:GetFunctionConcurrency",
          "lambda:GetFunction",
          "lambda:GetFunctionConfiguration",
          "lambda:DeleteFunctionConcurrency",
          "lambda:PutFunctionConcurrency",
          "lambda:DeleteLayerVersion",
          "lambda:GetLayerVersion",
          "lambda:ListLayerVersions",
        ],
        resource: "*",
      },
      {
        effect: "Allow",
        actions: [
          "iam:PassRole",
          "iam:ListAttachedRolePolicies",
          "iam:DetachRolePolicy",
          "iam:AttachRolePolicy",
          "iam:GetRolePolicy",
        ],
        resource: "*",
      },
      {
        effect: "Allow",
        actions: [
          "rds:DescribeDBClusters",
          "rds:DescribeDBInstances",
          "rds:DeleteDBInstance",
          "rds:RebootDBInstance",
        ],
        resource: "*",
      },
      {
        effect: "Allow",
        actions: ["dynamodb:DescribeTable"],
        resource: "arn:aws:dynamodb:*:*:table/*",
      },
      {
        effect: "Allow",
        actions: [
          "fis:CreateExperimentTemplate",
          "fis:StartExperiment",
          "fis:StopExperiment",
          "fis:GetExperiment",
          "fis:ListExperiments",
        ],
        resource: "*",
      },
      {
        effect: "Allow",
        actions: ["cloudwatch:DescribeAlarms"],
        resource: "*",
      },
    ],
  },
];

export function findFault(id: string): Fault | undefined {
  return faults.find((f) => f.id === id);
}

export function faultsByEnvironment(env: Fault["environment"]): Fault[] {
  return faults.filter((f) => f.environment === env);
}
