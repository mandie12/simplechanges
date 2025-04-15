import { ChevronLeft, ChevronRight, Ellipsis } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useState } from "react";

interface DataTableCustomPaginationProps {
  isPlaceholderData: boolean;
  setStartIndex: React.Dispatch<React.SetStateAction<number>>;
  startIndex: number;
  maxResults: number;
  currentPage: number;
  setCurrentPage: React.Dispatch<React.SetStateAction<number>>;
  setInputValue: React.Dispatch<React.SetStateAction<number>>;
  resultPerPage: number;
  setResultPerPage: React.Dispatch<React.SetStateAction<number>>;
  pageDestination: string | null;
  setPageDestination: React.Dispatch<React.SetStateAction<string | null>>;
}

export function DataTableCustomPagination({
  isPlaceholderData,
  setStartIndex,
  startIndex,
  maxResults,
  currentPage,
  setCurrentPage,
  setInputValue,
  resultPerPage,
  setResultPerPage,
  pageDestination,
  setPageDestination,
}: DataTableCustomPaginationProps) {
  const [goToPage, setGoToPage] = useState(currentPage);
  const handleChangeResultsPerPage = (e: string) => {
    setResultPerPage(parseInt(e));
    setStartIndex(0);
    setCurrentPage(1);
    setPageDestination(pageDestination);
  };
  const renderPageNumbers = (maxResults: number) => {
    const CENTER_BUTTONS = 3;
    const numberOfPages = maxResults;
    let centerButton = 1;
    let buttonLoop = 0;

    const buttons = [];

    const firstPages = [1, 2];
    const lastPages = [maxResults - 1, maxResults];

    //if pages are less than 6 show all pages numbers
    if (numberOfPages <= 5) {
      buttonLoop = 1;
      for (let i = buttonLoop; i <= numberOfPages; i++) {
        buttons.push(
          <Button
            className="disabled:bg-primary disabled:opacity-1 disabled:text-white"
            key={`i${i}`}
            variant="outline"
            onClick={() => {
              if (!isPlaceholderData) {
                setStartIndex((i - 1) * resultPerPage);
                setCurrentPage(i);
                setPageDestination(pageDestination);
              }
            }}
            disabled={currentPage === i}
          >
            {i}
          </Button>
        );
      }
      return buttons;
    }

    //add first page button and ellipsis if not current button 1 or 2
    if (!firstPages.includes(currentPage)) {
      buttons.push(
        <Button
          className="disabled:bg-primary"
          key={`firstButton`}
          variant="outline"
          onClick={() => {
            if (!isPlaceholderData) {
              setStartIndex(0);
              setCurrentPage(1);
              setPageDestination(pageDestination);
            }
          }}
          disabled={currentPage === 1}
        >
          {1}
        </Button>
      );
      if (currentPage !== 3) {
        buttons.push(
          <Button
            className="disabled:bg-primary pointer-events-none"
            key={`startEllipsis`}
            variant="outline"
          >
            <Ellipsis />
          </Button>
        );
      }
    }
    if (currentPage === 1) {
      buttonLoop = 1;
    } else {
      buttonLoop = currentPage - 1;
    }

    for (let i = buttonLoop; i <= numberOfPages; i++) {
      if (centerButton <= CENTER_BUTTONS) {
        buttons.push(
          <Button
            className="disabled:bg-primary disabled:opacity-1 disabled:text-white"
            key={`i${i}`}
            variant="outline"
            onClick={() => {
              if (!isPlaceholderData) {
                setStartIndex((i - 1) * resultPerPage);
                setCurrentPage(i);
                setPageDestination(pageDestination);
              }
            }}
            disabled={currentPage === i}
          >
            {i}
          </Button>
        );
      }
      centerButton = centerButton + 1;
    }

    //add  ellipsis and last page if current page is not the second last page or last page
    if (!lastPages.includes(currentPage)) {
      //checks its not second last page

      if (currentPage !== maxResults - 2) {
        buttons.push(
          <Button
            className="disabled:bg-primary pointer-events-none"
            key={`endEllipsis`}
            variant="outline"
          >
            <Ellipsis />
          </Button>
        );
      }

      buttons.push(
        <Button
          className="disabled:bg-primary"
          key={`maxButton`}
          variant="outline"
          onClick={() => {
            if (!isPlaceholderData) {
              setStartIndex((maxResults - 1) * resultPerPage);
              setCurrentPage(maxResults);
              setPageDestination(pageDestination);
            }
          }}
          disabled={currentPage === maxResults}
        >
          {maxResults}
        </Button>
      );
    }
    return buttons;
  };

  return (
    <>
      <hr className="h-px bg-border border-0" />

      <div className="flex flex-row justify-between py-3 px-4 items-center">
        <div className="flex flex-row">
          <span className="flex  text-sm justify-center items-center pr-4">
            Result per Page
          </span>
          <Select
            value={resultPerPage.toString()}
            onValueChange={(e) => handleChangeResultsPerPage(e)}
          >
            <SelectTrigger className="w-[80px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Rows</SelectLabel>
                <SelectItem value="25">25</SelectItem>
                <SelectItem value="50">50</SelectItem>
                <SelectItem value="100">100</SelectItem>
                <SelectItem value="200">200</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => {
              if (!isPlaceholderData) {
                setStartIndex(() => startIndex - resultPerPage);
                setCurrentPage((old) => old - 1);
                setPageDestination(pageDestination);
              }
            }}
            disabled={currentPage <= 1}
          >
            <ChevronLeft />
            <span>Back</span>
          </Button>

          {renderPageNumbers(maxResults)}
          <Button
            variant="outline"
            onClick={() => {
              if (!isPlaceholderData) {
                setStartIndex(() => startIndex + resultPerPage);
                setCurrentPage((old) => old + 1);
                setPageDestination(pageDestination);
              }
            }}
            disabled={currentPage === maxResults}
          >
            <span>Next</span>

            <ChevronRight />
          </Button>
        </div>
        <div className="flex flex-row justify-end  items-center gap-3">
          <span>Page</span>
          <Input
            type="number"
            placeholder=""
            className="w-16"
            min="1"
            value={goToPage}
            max={maxResults}
            onChange={(event) => {
              if (parseInt(event.target.value)) {
                setGoToPage(parseInt(event.target.value));
              }
            }}
          />
          <Button
            className="w-8 text-primary font-bold"
            type="submit"
            variant="ghost"
            onClick={() => {
              if (goToPage >= 1 && goToPage <= maxResults) {
                setStartIndex((goToPage - 1) * resultPerPage);
                setCurrentPage(goToPage);
                setPageDestination(pageDestination);
              } else {
                setInputValue(currentPage);
              }
            }}
          >
            Go
          </Button>
        </div>
      </div>
    </>
  );
}
