import { useData } from "@/lib/data";
import { useResource } from "@/hooks/useResource";

export function useCustomQuestions() {
  const data = useData();
  const resource = useResource("custom-questions", data.diary.customQuestions);
  const add = async (text) => {
    const question = await data.diary.addQuestion(text);
    resource.setData((list) => [...(list || []), question]);
    return question;
  };
  return { ...resource, add };
}

export function useDiaryEntries() {
  const data = useData();
  return useResource("diary-entries", data.diary.list);
}
