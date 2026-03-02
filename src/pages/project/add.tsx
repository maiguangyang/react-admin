import { useMutation } from "@apollo/client/react";
import { FC } from "react";
import { ProjectCreateInput } from "~@/__generated__/graphql";
import { useAntdAction } from "~@/hooks/useAntd";
import { useAction } from "./hooks";
import { CREATE_PROJECT } from "./queries";

const Add: FC = () => {
  const { title, model, FormData } = useAction();
  const { message } = useAntdAction();
  const [createProject, { loading }] = useMutation(CREATE_PROJECT);

  const handleCreate = (options: any) => {
    return createProject({ variables: { param: options?.variables } }).then((res: any) => {
      message.success('创建成功');
      return res;
    }).catch(() => {
      // Error is handled by global errorLink in Apollo
    });
  };

  return (
    <FormData<any, ProjectCreateInput>
      title={`新增${title}`}
      model={model}
      loading={loading}
      disabled={[]}
      required={[]}
      onCallback={handleCreate}
    />
  );
};

export default Add;
