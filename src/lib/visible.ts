/** Leave out items the site manager has hidden in the editor. */
export const visible = ({ data }: { data: { hidden?: boolean } }) => !data.hidden;
