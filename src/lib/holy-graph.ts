import type { FTProjectUser } from "@/types/intra";

export interface HolyGraphNode {
  slug: string;
  aliases?: string[];
  name: string;
  circle: number;
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  xp?: string;
  parents: string[];
}

/**
 * 42cursus Common Core Holy Graph layout (Circles 0 through 6).
 */
export const HOLY_GRAPH_NODES: HolyGraphNode[] = [
  // Circle 0
  {
    slug: "42cursus-libft",
    aliases: ["libft"],
    name: "Libft",
    circle: 0,
    x: 50,
    y: 50,
    parents: [],
  },
  // Circle 1
  {
    slug: "42cursus-ft_printf",
    aliases: ["ft_printf"],
    name: "ft_printf",
    circle: 1,
    x: 34,
    y: 44,
    parents: ["42cursus-libft"],
  },
  {
    slug: "42cursus-get_next_line",
    aliases: ["get_next_line"],
    name: "get_next_line",
    circle: 1,
    x: 50,
    y: 34,
    parents: ["42cursus-libft"],
  },
  {
    slug: "born2beroot",
    aliases: ["42cursus-born2beroot"],
    name: "Born2beroot",
    circle: 1,
    x: 66,
    y: 44,
    parents: ["42cursus-libft"],
  },
  // Circle 2
  {
    slug: "42cursus-push_swap",
    aliases: ["push_swap"],
    name: "push_swap",
    circle: 2,
    x: 24,
    y: 30,
    parents: ["42cursus-ft_printf", "42cursus-get_next_line"],
  },
  {
    slug: "minitalk",
    aliases: ["pipex"],
    name: "minitalk / pipex",
    circle: 2,
    x: 50,
    y: 20,
    parents: ["42cursus-get_next_line"],
  },
  {
    slug: "so_long",
    aliases: ["42cursus-fdf", "fdf", "42cursus-fract-ol", "fract-ol"],
    name: "so_long / FdF / fract-ol",
    circle: 2,
    x: 76,
    y: 30,
    parents: ["born2beroot", "42cursus-get_next_line"],
  },
  // Circle 3
  {
    slug: "42cursus-minishell",
    aliases: ["minishell"],
    name: "minishell",
    circle: 3,
    x: 24,
    y: 66,
    parents: ["42cursus-push_swap", "minitalk"],
  },
  {
    slug: "42cursus-philosophers",
    aliases: ["philosophers"],
    name: "Philosophers",
    circle: 3,
    x: 76,
    y: 66,
    parents: ["minitalk", "so_long"],
  },
  // Circle 4
  {
    slug: "netpractice",
    aliases: ["42cursus-netpractice"],
    name: "NetPractice",
    circle: 4,
    x: 20,
    y: 82,
    parents: ["42cursus-minishell"],
  },
  {
    slug: "cub3d",
    aliases: ["minirt", "42cursus-cub3d", "42cursus-minirt"],
    name: "cub3d / miniRT",
    circle: 4,
    x: 50,
    y: 74,
    parents: ["42cursus-minishell", "42cursus-philosophers"],
  },
  {
    slug: "cpp-module-00",
    aliases: [
      "cpp-module-04",
      "cpp-module-03",
      "cpp-module-02",
      "cpp-module-01",
    ],
    name: "CPP 00-04",
    circle: 4,
    x: 80,
    y: 82,
    parents: ["42cursus-philosophers"],
  },
  // Circle 5
  {
    slug: "cpp-module-09",
    aliases: [
      "cpp-module-05",
      "cpp-module-06",
      "cpp-module-07",
      "cpp-module-08",
    ],
    name: "CPP 05-09",
    circle: 5,
    x: 34,
    y: 88,
    parents: ["cpp-module-00", "netpractice"],
  },
  {
    slug: "inception",
    aliases: ["42cursus-inception"],
    name: "Inception",
    circle: 5,
    x: 50,
    y: 90,
    parents: ["netpractice", "cub3d"],
  },
  {
    slug: "webserv",
    aliases: ["ft_irc", "42cursus-webserv", "42cursus-ft_irc"],
    name: "webserv / ft_irc",
    circle: 5,
    x: 66,
    y: 88,
    parents: ["cub3d", "cpp-module-00"],
  },
  // Circle 6
  {
    slug: "ft_transcendence",
    aliases: ["42cursus-ft_transcendence"],
    name: "ft_transcendence",
    circle: 6,
    x: 50,
    y: 10,
    parents: ["inception", "webserv", "cpp-module-09"],
  },
];

export type NodeMatchState =
  | { kind: "validated"; mark: number | null; projectName: string }
  | { kind: "failed"; mark: number | null; projectName: string }
  | { kind: "in_progress"; status: string; projectName: string }
  | { kind: "unavailable" };

export function resolveHolyGraphNode(
  node: HolyGraphNode,
  projectsUsers: FTProjectUser[]
): NodeMatchState {
  const candidates = [node.slug, ...(node.aliases ?? [])];
  const matches = projectsUsers.filter((pu) => {
    const slug = pu.project.slug.toLowerCase();
    const name = pu.project.name.toLowerCase();
    return candidates.some(
      (c) => slug === c.toLowerCase() || name === c.toLowerCase()
    );
  });

  if (matches.length === 0) return { kind: "unavailable" };

  // Prefer validated, then in_progress, then failed
  const validated = matches.find((m) => m["validated?"] === true);
  if (validated) {
    return {
      kind: "validated",
      mark: validated.final_mark,
      projectName: validated.project.name,
    };
  }

  const inProgress = matches.find(
    (m) => m.status !== "finished" && m.status !== "parent"
  );
  if (inProgress) {
    return {
      kind: "in_progress",
      status: inProgress.status,
      projectName: inProgress.project.name,
    };
  }

  const latest = matches[0];
  return {
    kind: "failed",
    mark: latest.final_mark,
    projectName: latest.project.name,
  };
}
