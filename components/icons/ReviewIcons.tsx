import { GoFileCode } from "react-icons/go";
import { HiViewGridAdd } from "react-icons/hi";
import { LuChevronsUpDown, LuExternalLink, LuFileDiff } from "react-icons/lu";
import { MdChevronLeft } from "react-icons/md";
import { TbChevronDown, TbFile, TbFilePlus, TbPlus, TbTerminal2 } from "react-icons/tb";

import { createIcon } from "./createIcon";

export const AddIcon = createIcon(TbPlus);
export const BranchMergeDirectionIcon = createIcon(MdChevronLeft);
export const ChangedFilesIcon = createIcon(LuFileDiff);
export const DiffExpandIcon = createIcon(LuChevronsUpDown);
export const DiffFileRowIcon = createIcon(GoFileCode);
export const DropdownCaretIcon = createIcon(TbChevronDown);
export const ExternalLinkIcon = createIcon(LuExternalLink);
export const OptionsMenuIcon = createIcon(HiViewGridAdd);
export const RunLogCommandIcon = createIcon(TbTerminal2);
export const RunLogFileReadIcon = createIcon(TbFile);
export const RunLogFileWriteIcon = createIcon(TbFilePlus);
