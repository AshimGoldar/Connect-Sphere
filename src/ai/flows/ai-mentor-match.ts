'use server';

/**
 * @fileOverview A mentor matching AI agent.
 *
 * - aiMentorMatch - A function that handles the mentor matching process.
 * - AIMentorMatchInput - The input type for the aiMentorMatch function.
 * - AIMentorMatchOutput - The return type for the aiMentorMatch function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AIMentorMatchInputSchema = z.object({
  studentProfile: z
    .string()
    .describe('The student profile, including interests, goals and target colleges.'),
  mentorProfiles: z.array(z.string()).describe('A list of mentor profiles.'),
});
export type AIMentorMatchInput = z.infer<typeof AIMentorMatchInputSchema>;

const AIMentorMatchOutputSchema = z.array(
  z.object({
    mentorProfile: z.string().describe('The mentor profile.'),
    rank: z.number().describe('The rank of the mentor for the student.'),
    reason: z.string().describe('The reason why the mentor is a good match.'),
  })
);
export type AIMentorMatchOutput = z.infer<typeof AIMentorMatchOutputSchema>;

export async function aiMentorMatch(input: AIMentorMatchInput): Promise<AIMentorMatchOutput> {
  return aiMentorMatchFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiMentorMatchPrompt',
  input: {schema: AIMentorMatchInputSchema},
  output: {schema: AIMentorMatchOutputSchema},
  prompt: `You are an AI mentor matching expert. You will be provided a student profile, and a list of mentor profiles.
Your goal is to rank the mentors based on their suitability for the student.

Student Profile: {{{studentProfile}}}

Mentor Profiles:
{{#each mentorProfiles}}
- {{{this}}}
{{/each}}

Rank the mentors and provide a reason for the ranking. Output a JSON array of objects, each object should contain the mentorProfile, rank, and reason. The rank should be a number.
`,
});

const aiMentorMatchFlow = ai.defineFlow(
  {
    name: 'aiMentorMatchFlow',
    inputSchema: AIMentorMatchInputSchema,
    outputSchema: AIMentorMatchOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
