import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import { postComment } from "@/services/api/events";
import { toastDurationConstant } from "@/utils/toastConstant";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const FormSchema = z.object({
  textarea: z.string(),
});

export default function UserCommentTexArea({
  elementName,
  elementType,
}: {
  elementName: string;
  elementType: string;
}) {
  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      textarea: "",
    },
  });
  const [isLoading, setIsLoading] = useState(false);
  const queryClient = useQueryClient();

  async function onSubmit(data: z.infer<typeof FormSchema>) {
    setIsLoading(true);

    const response = await postComment(elementType, elementName, data.textarea);
    setIsLoading(false);
    queryClient.invalidateQueries({
      queryKey: ["commentsTab", elementName, elementType],
    });
    toast({
      title: response.message,
      description: data.textarea,
      duration: toastDurationConstant,
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="bg-accent">
        <div className="pb-2" data-testid="UserCommentTextArea-form">
          <FormField
            control={form.control}
            name="textarea"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Textarea
                    className="bg-white resize-none rounded-lg "
                    placeholder="Add your comment"
                    {...field}
                  />
                </FormControl>
              </FormItem>
            )}
          />
        </div>
        <div className="flex flex-row-reverse items-center gap-2">
          <Button
            type="submit"
            variant="default"
            size="sm"
            className="font-normal"
            disabled={isLoading}
          >
            Post
          </Button>
        </div>
      </form>
    </Form>
  );
}
