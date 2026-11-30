import type { Metadata } from "next";
import { CreateFlow } from "@/components/create/CreateFlow";
import { initialStep, parseCreateParams } from "@/lib/create-flow";

export const metadata: Metadata = {
  title: "Create a surprise",
  description: "Choose an occasion and a package to start your personalised Wishora surprise.",
};

interface CreatePageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function CreatePage({ searchParams }: CreatePageProps) {
  const selection = parseCreateParams(await searchParams);
  return <CreateFlow initialSelection={selection} initialStep={initialStep(selection)} />;
}
