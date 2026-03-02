import { graphql } from '~@/__generated__/gql';

// --- Queries ---

export const GET_PROJECTS = graphql(`
  query GetProjects($current_page: Int = 1, $per_page: Int = 10, $sort: [ProjectSortType!], $q: String, $filter: ProjectFilterType, $rand: Boolean = false) {
    projects(current_page: $current_page, per_page: $per_page, sort: $sort, q: $q, filter: $filter, rand: $rand) {
      current_page
      per_page
      total
      total_page
      data {
        id
        name
        desc
        state
        weight
        isBuild
        createdAt
        updatedAt
        isDelete
      }
    }
  }
`);

export const GET_PROJECT_DETAIL = graphql(`
  query GetProjectDetail($id: String!) {
    project(id: $id) {
      id
      name
      desc
      state
      weight
      tables {
        id
        title
        tableName
        isNav
        isAuth
        fields {
          id
          title
          name
          required
          model
          len
          comment
          index
          value
          validator
        }
      }
    }
  }
`);


// --- Mutations ---

export const CREATE_PROJECT = graphql(`
  mutation CreateProject($param: ProjectCreateInput!) {
    createProject(param: $param) {
      id
      name
    }
  }
`);

export const UPDATE_PROJECT = graphql(`
  mutation UpdateProject($param: ProjectUpdateInput!) {
    updateProject(param: $param) {
      id
      name
    }
  }
`);

export const DELETE_PROJECT = graphql(`
  mutation DeleteProject($id: [String!]!) {
    deleteProject(id: $id) 
  }
`);

export const RECOVER_PROJECT = graphql(`
  mutation RecoverProject($id: [String!]!) {
    recoveryProject(id: $id) 
  }
`);

export const TRIGGER_GPT_BUILD = graphql(`
  mutation GptBuildProject($id: String!) {
    gptBuildProject(id: $id)
  }
`);
