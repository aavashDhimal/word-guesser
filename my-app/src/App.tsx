import React, { useEffect, useRef, useState } from "react";
import './App.css'
type RowsProps = {
    tile: string[];
    typed: string[];
    row: number
    word: string
}


type BoxProps = {
    letter: string
    row: number
    col: number
    entered?: Boolean
    word: string
}

enum Status {
    Pending = "PENDING",
    Approved = "APPROVED",
    Rejected = "REJECTED"
}


function Box({ letter, col, entered, word }: BoxProps) {
    let Cname = "box"
    if (entered) {
        if (letter && letter == word.split('')[col]) { Cname += " correct" }
        if (letter && word.split('').includes(letter)) {
            Cname += " avilable"
        } else if (letter && letter != word.split('')[col]) {
            Cname += " incorrect"
        }

    }
    return (
        <div className={Cname}>
            {letter}
        </div>
    )
}

function Rows({ tile, typed, row, word }: RowsProps) {

    return (
        <>
            {typed[row].length > 0 ? (
                <div className="rows">
                    {typed[row]?.split('')?.map((letter: string, i: number) => {
                        return (
                            <Box entered={true} row={row} col={i} letter={letter} word={word} />
                        )
                    })}
                </div>) : (
                <div className="rows">
                    {tile.map((letter: string, i: number) => {
                        return (
                            <Box entered={false} row={row} col={i} letter={letter} word={word} />

                        )
                    })}
                </div>
            )}
        </>

    )

}


async function validateWord(word: string) {
    const data = await (await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`)).json();
    console.log(data,'data')
    if (data[0].word) {
        return {
            status: true
        }
    } else {
        return {
            status: false,
            message: data.message
        }
    }
}

function App() {

    const [tiles, setTiles] = useState(new Array(5).fill(new Array(5).fill('')));
    const [typed, setTyped] = useState(new Array(5).fill(''));

    const pointerRef = useRef<HTMLDivElement>(null);
    const [activeIndex, setActiveIndex] = useState([0, 0])
    const [status, setStatus] = useState(Status.Pending)
    const [word, setWord] = useState("")

    useEffect(() => {
        getWords()
        pointerRef?.current?.focus()

        async function getWords() {
            const data = await (await fetch("https://random-word-api.vercel.app/api?words=1&length=5")).json();
            setWord(data[0]?.toUpperCase())
        }
    }, [])

    async function onValueChange(e: React.KeyboardEvent<HTMLDivElement>) {
        if (status == Status.Rejected || activeIndex[0] > 4 || activeIndex[1] < 0) return;
        const regex = new RegExp("^[A-Z]$");

        const [row, col] = activeIndex;
        if (e.key == "Enter" && activeIndex[1] == 4) {



            const valid = await validateWord(tiles[activeIndex[0]].join(''));
            if (!valid.status) return;


            const tempTyped = [...typed]
            tempTyped[activeIndex[0]] = tiles[activeIndex[0]].join('')
            setTyped(tempTyped)

            if (word == tiles[activeIndex[0]].join('')) {
                setStatus(Status.Approved);
                return;
            }
            if (word !== tiles[activeIndex[0]].join('') && activeIndex[0] == 4) {
                setStatus(Status.Rejected)
            }

            setActiveIndex([activeIndex[0] + 1, 0]);
        }

        if (e.key == "Backspace" || e.key == "Delete") {
            const newTiles = [...tiles]
            newTiles[row][col] = '';

            if (col > 0) setActiveIndex([row, col - 1]);
            setTiles(newTiles);
            return;
        }



        if (!regex.test(e.key.toUpperCase())) return
        const newTiles = tiles.map((row, idx) =>
            idx === activeIndex[0] ? [...row] : row
        );
        newTiles[activeIndex[0]][activeIndex[1]] = e.key.toUpperCase()
        setTiles(newTiles);

        if (activeIndex[1] >= 4) return
        setActiveIndex([activeIndex[0], activeIndex[1] + 1])

    }

    return (
        <>

            <div ref={pointerRef} tabIndex={0} className="main-wrapper" onKeyDownCapture={(e) => onValueChange(e)} >
                <div className="main">
                    {tiles.map((tile: string[], i: number) => (
                        <div className="tile-rows">
                            <Rows
                                typed={typed} row={i} key={i} tile={tile} word={word} />
                        </div>
                    ))}
                </div>
                <div className="results">
                    {status == Status.Approved ? (
                        <div>
                            <h2>You Won</h2>
                            <h4>Challenge Completed</h4>
                        </div>) : ('')}
                    {status == Status.Rejected ? (
                        <div>
                            <h2>You Fail</h2>
                            <h4>Disgrace</h4>
                            <h5>Correct Answer : {word}</h5>
                        </div>) : ('')}
                </div>
            </div>

        </>
    )
}

export default App