export interface InsertCollaborator {
  collaborator_id: string;
  type: string;
}

export type InsertReleaseCollaboratorParams = InsertCollaborator & {
  release_id: string;
};

export type InsertTrackCollaboratorParams = InsertCollaborator & {
  track_id: string;
};

export type UploadCollaboratorsResponse = {
  insert_collaborators: {
    returning: {
      id: string;
    }[];
  };
  insert_release_collaborators: {
    returning: {
      id: string;
    }[];
  };
};
