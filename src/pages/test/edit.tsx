import { FC } from 'react';
import { Project, ProjectUpdateInput } from '~@/__generated__/graphql';
import { useGraphql } from '~@/hooks/useGraphql';
import { useAction } from './hooks';

const Edit: FC = () => {
  const { title, model, FormData } = useAction();
  const [formEdit, { loading }] = useGraphql<Project, ProjectUpdateInput>(model).Update();

  return (
    <FormData title={`修改${title}`} model={model} loading={loading} disabled={[]}      required={[]}
      onCallback={(opts: any) => formEdit(opts as any)}
    />
  );
};

export default Edit;
