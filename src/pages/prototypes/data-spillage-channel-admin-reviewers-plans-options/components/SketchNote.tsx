import { SectionNotice } from '@mattermost/compass-ui/components/section-notice';

type SketchNoteProps = {
    description: string;
};

export default function SketchNote({ description }: SketchNoteProps) {
    return (
        <SectionNotice
            type="info"
            title="Sketch note"
            description={description}
        />
    );
}
