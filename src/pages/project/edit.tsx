/*
 * @Author: Marlon.M
 * @Email: maiguangyang@163.com
 * @Date: 2025-11-11 07:55:57
 */
import { useMutation } from "@apollo/client/react";
import { FC } from "react";
import { useAntdAction } from "~@/hooks/useAntd";
import { useAction } from "./hooks";
import { UPDATE_PROJECT } from "./queries";

const Edit: FC = () => {
  const { title, model, FormData } = useAction();
  const { message } = useAntdAction();
  const [updateProject, { loading }] = useMutation(UPDATE_PROJECT);

  const handleUpdate = (options: any) => {
    return updateProject({ variables: { param: options?.variables } }).then((res: any) => {
      message.success('修改成功');
      return res;
    }).catch(() => {
      // Handled globally
    });
  };

  return (
    <FormData
      title={`修改${title}`}
      model={model}
      loading={loading}
      disabled={[]}
      required={[]}
      onCallback={handleUpdate}
    />
  );
};

export default Edit;
